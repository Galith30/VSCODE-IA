-- Vérification de sécurité de la recherche par le sens (stories 4.3 et 4.4).
-- À lancer dans le SQL Editor de Supabase, après la migration 0014.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur, et un administrateur, qui
-- ont chacun leur propre espace ouvert. Il joue leurs recherches contre le dossier personnel
-- de A, puis le seuil, les filtres et les limites. Il affiche « OK » ou « ÉCHEC » pour chaque
-- test, puis ANNULE TOUT (rollback, à la fin).
-- Il n'appelle pas l'IA : les vecteurs sont faux. Il ne se connecte à aucun compte et ne
-- contient ni clé, ni mot de passe, ni vrai code. Vos documents ne sont pas touchés.
-- Résultat attendu : « OK » sur les 48 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

-- Joue une commande à la place d'une session. Une erreur rend « REFUS » et son
-- code, sans rien garder de la commande. Disparaît avec le rollback.
create function pg_temp.jouer(role_joue text, compte uuid, seance uuid, commande text)
returns text
language plpgsql
as $$
declare
  reponse text;
begin
  perform set_config('request.jwt.claims', json_strip_nulls(json_build_object(
    'sub', compte, 'role', role_joue, 'session_id', seance))::text, true);
  begin
    execute format('set local role %I', role_joue);
    execute commande into reponse;
  exception when others then
    reponse := 'REFUS ' || sqlstate;
  end;
  execute 'reset role';
  return reponse;
end;
$$;

-- Le serveur, avec la clé secrète : sans personne ni session dans son jeton.
create function pg_temp.serveur(commande text)
returns text
language sql
as $$
  select pg_temp.jouer('service_role', null, null, commande);
$$;

-- Un vecteur fictif : proche de 1 veut dire « du même sujet » que la recherche.
create function pg_temp.vecteur(ressemblance double precision)
returns text
language sql
as $$
  select '[' || string_agg((case i when 700 then ressemblance
                                   when 701 then sqrt(1 - ressemblance * ressemblance)
                                   else 0 end)::text, ',' order by i) || ']'
  from generate_series(1, 768) as i;
$$;

-- Le serveur prépare un document. Chaque passage a son texte et sa ressemblance.
create function pg_temp.preparer(document uuid, personne uuid, seance uuid, textes text[], notes double precision[])
returns text
language plpgsql
as $$
declare
  debut jsonb;
begin
  debut := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 1000, true)',
                                  document, personne, seance));
  return (debut ->> 'etat') || coalesce(' ' || pg_temp.serveur(format(
    'select public.enregistrer_preparation(%L, %L, %L, %L)', debut ->> 'preparation', personne, seance,
    (select jsonb_agg(jsonb_build_object('texte', t, 'vecteur', pg_temp.vecteur(n)) order by r)
     from unnest(textes, notes) with ordinality as x (t, n, r)))), '');
exception when others then
  return coalesce(debut::text, '') || ' erreur ' || sqlerrm;
end;
$$;

do $verification$
declare
  lea constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  lea_ordi constant uuid := gen_random_uuid();
  lea_tel constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  -- De fausses preuves : le script ne connaît aucun vrai code.
  creer constant text := 'select public.creer_espace(repeat(''a'', 64)) ->> ''etat''';
  ouvrir constant text := 'select public.ouvrir_espace(repeat(''a'', 64)) ->> ''etat''';
  verrouiller constant text := 'select public.verrouiller_espace() ->> ''etat''';
  -- La recherche ressemble exactement au dossier de A. Vos vrais documents sont loin.
  cherche constant text := pg_temp.vecteur(1);
  -- Les titres trouvés, dans l'ordre.
  titres constant text := 'select (select string_agg(d ->> ''titre'', '', '' order by n) from jsonb_array_elements('
    'public.trouver_documents(%L, %L, %L, %s, %L, %L, %L, 1000) -> ''documents'') with ordinality as e (d, n))';
  -- Une recherche de 100 tokens, sous les vraies limites.
  reserver constant text :=
    'select public.reserver_recherche_ia(%L, %L, %L, %s, %s, %s, %s, %s, 30000, %s)';
  essai record;
  valeur text;
  autre text;
  ouvert text;
  verrouille text;
  expire text;
  ailleurs text;
  categorie uuid;
  autre_categorie uuid;
  dossier_a uuid;
  dossier_b uuid;
  proche uuid;
  tres_proche uuid;
  loin uuid;
  ancien uuid;
  numero uuid;
  appel uuid;
begin
  if to_regprocedure('public.statut_affiche(text, timestamptz)') is null then
    insert into resultats (test, reussi, detail)
    values ('La recherche par le sens existe', false,
            'Lancez d''abord supabase/migrations/0014_recherche_par_le_sens.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname)
  into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('reserver_recherche_ia', 'statut_affiche', 'trouver_documents')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('Une personne connectée peut chercher ; seule la clé secrète réserve une recherche',
          coalesce(valeur = 'authenticated statut_affiche, authenticated trouver_documents, '
                   'service_role reserver_recherche_ia', false), coalesce(valeur, 'personne'));

  insert into resultats (test, reussi)
  select 'La recherche garde les droits de la personne', count(*) = 2 and not bool_or(prosecdef)
  from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('trouver_documents', 'statut_affiche');

  select string_agg(t.nom || ' ' || d.droit, ', ') into valeur
  from (values ('passages'), ('usages_ia'), ('documents')) as t (nom),
       (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) as d (droit)
  where has_table_privilege('service_role', 'public.' || t.nom, d.droit)
     or (d.droit in ('SELECT', 'INSERT', 'UPDATE')
         and has_any_column_privilege('service_role', 'public.' || t.nom, d.droit));
  insert into resultats (test, reussi, detail)
  values ('La clé secrète n''a toujours aucun droit direct sur les tables', valeur is null, coalesce(valeur, 'aucun droit'));

  -- B. Les comptes, les documents et leurs passages ---------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (lea_tel, lea, now(), now()),
         (bruno_ordi, bruno, now(), now()), (chef_ordi, chef, now(), now());
  update public.profils set role = 'administrateur' where id = chef;
  select id into categorie from public.categories where not reservee order by id limit 1;
  select id into autre_categorie from public.categories where not reservee order by id offset 1 limit 1;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, creer);
  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, creer);
  perform pg_temp.jouer('authenticated', chef, chef_ordi, creer);

  dossier_a := pg_temp.jouer('authenticated', lea, lea_ordi,
    'insert into public.documents (titre, texte, visibilite) '
    'values (''Zygomor de A'', ''Zygomor zorgluba'', ''personnel'') returning id');
  dossier_b := pg_temp.jouer('authenticated', bruno, bruno_ordi,
    'insert into public.documents (titre, texte, visibilite) '
    'values (''Dossier de B'', ''Contenu de B'', ''personnel'') returning id');
  proche := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) '
    'values (''Proche'', ''Tout le texte'', %L) returning id', categorie));
  tres_proche := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) '
    'values (''Très proche'', ''Tout le texte'', %L) returning id', autre_categorie));
  loin := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) '
    'values (''Loin'', ''Un zorgluba'', %L) returning id', categorie));
  -- Comme les documents de démonstration : ajouté par un script, jamais préparé.
  perform set_config('request.jwt.claims', '', true);
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Ancien', 'Encore un zorgluba', categorie) returning id into ancien;
  -- Le même, personnel : « À préparer » lui aussi.
  insert into public.documents (auteur_id, titre, texte, visibilite, espace_id)
  select lea, 'Ancien zygomor de A', 'Zygomor', 'personnel', e.id
  from public.espaces_personnels e where e.proprietaire_id = lea;

  valeur := concat_ws(', ',
    pg_temp.preparer(dossier_a, lea, lea_ordi, '{Zygomor zorgluba}', '{1}'),
    pg_temp.preparer(dossier_b, bruno, bruno_ordi, '{Contenu de B}', '{0.95}'),
    pg_temp.preparer(proche, lea, lea_ordi, '{Début sans rapport,Le bon passage,La fin}', '{0.1,0.8,0.75}'),
    pg_temp.preparer(tres_proche, bruno, bruno_ordi, '{Le meilleur passage}', '{0.9}'),
    pg_temp.preparer(loin, lea, lea_ordi, '{Un zorgluba}', '{0.2}'));
  insert into resultats (test, reussi, detail)
  values ('Cinq documents fictifs sont préparés',
          valeur = 'commencee enregistree, commencee enregistree, commencee enregistree, '
                   'commencee enregistree, commencee enregistree', valeur);

  -- C. B, puis l'administrateur, contre A -------------------------------------
  -- Leur recherche a exactement le vecteur du dossier de A. Chaque tentative est jouée
  -- deux fois : l'espace de A ouvert, puis verrouillé.

  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values
      ('ne trouve pas le dossier de A dans les documents partagés',
       format('select nullif(public.trouver_documents(''partage'', ''zygomor'', %L, 0.5)::text ilike ''%%zygomor%%'', false)', cherche)),
      ('ne le trouve pas dans son propre espace',
       format('select nullif(public.trouver_documents(''personnel'', ''zygomor'', %L, 0.5)::text ilike ''%%zygomor%%'', false)', cherche)),
      ('ne le trouve pas sans aucun seuil',
       format('select nullif((public.trouver_documents(''partage'', ''zorgluba'', %L, -1, null, false, null, 1000)::text '
              '|| public.trouver_documents(''personnel'', ''zorgluba'', %L, -1, null, false, null, 1000)::text) ilike ''%%zygomor%%'', false)', cherche, cherche)),
      ('n''en compte aucun de plus dans son espace',
       format('select nullif((public.trouver_documents(''personnel'', ''zorgluba'', %L, 0.99) ->> ''total'')::int, 0)', cherche)),
      ('ne voit pas les dossiers « À préparer » de A',
       'select nullif((public.trouver_documents(''personnel'', '''', null, 1, null, false, ''a_preparer'') ->> ''total'')::int, 0)'),
      ('ne voit aucun dossier parmi les documents partagés « À préparer »',
       'select nullif(public.trouver_documents(''partage'', '''', null, 1, null, false, ''a_preparer'', 1000)::text ilike ''%zygomor%'', false)'),
      ('n''obtient rien avec une portée inventée',
       format('select public.trouver_documents(''tout'', ''zorgluba'', %L, -1)', cherche))
    ) as e (nom, commande)
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    ouvert := pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande);
    perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
    verrouille := pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom, ouvert is null and verrouille is null,
            'Espace de A ouvert : ' || coalesce(ouvert, 'rien')
            || ' ; verrouillé : ' || coalesce(verrouille, 'rien'));
  end loop;

  -- La réponse complète ne bouge pas : ni un nombre, ni un ordre ne trahit A.
  valeur := format('select md5(public.trouver_documents(''partage'', ''zorgluba'', %L, -1, null, false, null, 1000)::text)', cherche);
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  ouvert := pg_temp.jouer('authenticated', bruno, bruno_ordi, valeur);
  begin
    delete from public.documents where id = dossier_a;
    verrouille := pg_temp.jouer('authenticated', bruno, bruno_ordi, valeur);
    raise exception 'annuler' using errcode = 'P0999';
  exception when sqlstate 'P0999' then
    null;
  end;
  insert into resultats (test, reussi)
  values ('La réponse donnée à B est la même, que le dossier de A existe ou non',
          coalesce(ouvert = verrouille and ouvert not like 'REFUS%', false));

  for essai in
    select * from (values
      ('anon', 'Un visiteur ne cherche rien', format('select public.trouver_documents(''partage'', ''x'', %L, 0)', cherche)),
      ('service_role', 'La clé secrète non plus', format('select public.trouver_documents(''partage'', ''x'', %L, 0)', cherche)),
      ('authenticated', 'B ne réserve pas une recherche directement', format(reserver, bruno, bruno_ordi, false, 100, 100, 0, 1, 100, 1000)),
      ('authenticated', 'B n''use pas les recherches de A', format(reserver, lea, lea_ordi, false, 100, 100, 0, 1, 100, 1000))
    ) as e (role_joue, nom, commande)
  loop
    valeur := pg_temp.jouer(essai.role_joue, case essai.role_joue when 'authenticated' then bruno end,
                            case essai.role_joue when 'authenticated' then bruno_ordi end, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom, coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'rien'));
  end loop;

  -- D. A, quand son espace n'est pas ouvert -----------------------------------

  for essai in
    select * from (values
      ('ne trouve rien dans son espace', format('select public.trouver_documents(''personnel'', ''zorgluba'', %L, -1)', cherche)),
      ('ne voit pas ses dossiers « À préparer »', 'select public.trouver_documents(''personnel'', '''', null, 1, null, false, ''a_preparer'')'),
      ('ne trouve pas son dossier parmi les partagés',
       format('select nullif(public.trouver_documents(''partage'', ''zygomor'', %L, 0.5)::text ilike ''%%zygomor%%'', false)', cherche))
    ) as e (nom, commande)
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
    verrouille := pg_temp.jouer('authenticated', lea, lea_ordi, essai.commande);
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    ailleurs := pg_temp.jouer('authenticated', lea, lea_tel, essai.commande);
    update public.ouvertures_espace set derniere_activite = now() - interval '15 minutes'
    where session_id = lea_ordi;
    expire := pg_temp.jouer('authenticated', lea, lea_ordi, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Espace non ouvert : A ' || essai.nom,
            verrouille is null and ailleurs is null and expire is null,
            'Verrouillé : ' || coalesce(verrouille, 'rien') || ' ; autre appareil : ' || coalesce(ailleurs, 'rien')
            || ' ; après 15 minutes : ' || coalesce(expire, 'rien'));
  end loop;

  -- E. Ce que la recherche trouve ---------------------------------------------

  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  for essai in
    select * from (values
      ('Espace ouvert, A trouve son dossier, et lui seul', lea, lea_ordi,
       format(titres, 'personnel', 'x', cherche, 0.5, null, false, null), 'Zygomor de A'),
      ('B trouve son propre dossier dans son espace', bruno, bruno_ordi,
       format(titres, 'personnel', 'x', cherche, 0.5, null, false, null), 'Dossier de B'),
      ('Le plus ressemblant d''abord ; sous le seuil, un document n''est pas montré', bruno, bruno_ordi,
       format(titres, 'partage', 'zyglotron', cherche, 0.5, null, false, null), 'Très proche, Proche'),
      ('Un vecteur vide de sens ne trouve rien', bruno, bruno_ordi,
       format(titres, 'partage', 'zyglotron', '[' || repeat('0,', 767) || '0]', 0.5, null, false, null), null),
      ('Un seuil plus haut en montre moins', bruno, bruno_ordi,
       format(titres, 'partage', 'zyglotron', cherche, 0.85, null, false, null), 'Très proche'),
      ('Puis ceux qui contiennent le mot exact, même jamais préparés', bruno, bruno_ordi,
       format(titres, 'partage', 'zorgluba', cherche, 0.5, null, false, null) , 'Très proche, Proche, Ancien, Loin'),
      ('Le filtre par catégorie s''applique', bruno, bruno_ordi,
       format(titres, 'partage', 'zyglotron', cherche, 0.5, autre_categorie, false, null), 'Très proche'),
      ('« Mes documents seulement » aussi', lea, lea_ordi,
       format(titres, 'partage', 'zyglotron', cherche, 0.5, null, true, null), 'Proche'),
      ('Le statut « À préparer » montre le document ancien', chef, chef_ordi,
       format(titres, 'partage', 'zorgluba', null, 1, null, false, 'a_preparer'), 'Ancien'),
      ('Le statut « Prêt » montre celui qui est préparé', chef, chef_ordi,
       format(titres, 'partage', 'zorgluba', null, 1, null, false, 'pret'), 'Loin')
    ) as e (nom, joueur, seance, commande, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande);
    -- Deux documents ajoutés au même instant : leur ordre ne compte pas.
    if essai.attendu like '%Ancien, Loin' then
      valeur := replace(valeur, 'Loin, Ancien', 'Ancien, Loin');
    end if;
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur is not distinct from essai.attendu, coalesce(valeur, 'rien'));
  end loop;

  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select (select string_agg(m ->> ''texte'', '''') from jsonb_array_elements(r #> ''{documents,1,extrait}'') as m) '
    '|| '' / '' || (r ->> ''total'') from public.trouver_documents(''partage'', ''zyglotron'', %L, 0.5) as r', cherche));
  insert into resultats (test, reussi, detail)
  values ('L''extrait vient du passage le plus proche', coalesce(valeur = 'Le bon passage / 2', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select jsonb_array_length(r -> ''documents'') || '' sur '' || (r ->> ''total'') '
    'from public.trouver_documents(''partage'', ''zyglotron'', %L, 0.5, null, false, null, 1) as r', cherche));
  insert into resultats (test, reussi, detail)
  values ('Le nombre total est donné, même si la liste est coupée', coalesce(valeur = '1 sur 2', false), coalesce(valeur, 'rien'));

  update public.documents set statut = 'en_preparation', signale_le = clock_timestamp() - interval '121 seconds'
  where id = loin;
  valeur := coalesce(pg_temp.jouer('authenticated', chef, chef_ordi,
      format(titres, 'partage', 'zorgluba', null, 1, null, false, 'erreur')), 'rien')
    || ' / ' || coalesce(pg_temp.jouer('authenticated', chef, chef_ordi,
      format(titres, 'partage', 'zorgluba', null, 1, null, false, 'en_preparation')), 'rien');
  insert into resultats (test, reussi, detail)
  values ('Une préparation arrêtée depuis 2 minutes est dans « Erreur »', valeur = 'Loin / rien', valeur);

  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'update public.documents set texte = ''Autre'' where id = %L returning id', tres_proche));
  perform pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'delete from public.documents where id = %L returning id', proche));
  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi,
    format(titres, 'partage', 'zyglotron', cherche, 0.5, null, false, null));
  insert into resultats (test, reussi, detail)
  values ('Un document supprimé, ou dont le texte a changé, n''est plus trouvé', valeur is null, coalesce(valeur, 'rien'));

  -- F. Préparer un ancien dossier personnel -----------------------------------

  select id into numero from public.documents where titre = 'Ancien zygomor de A' and auteur_id = lea;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  valeur := concat_ws(' ',
    pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''', numero, chef, chef_ordi)),
    pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''', numero, lea, lea_ordi)));
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  valeur := concat_ws(' ', valeur, pg_temp.preparer(numero, lea, lea_ordi, '{Zygomor}', '{0.3}'),
    pg_temp.preparer(ancien, chef, chef_ordi, '{Ancien}', '{0.3}'));
  insert into resultats (test, reussi, detail)
  values ('Un ancien dossier : refusé à l''administrateur, refusé verrouillé, permis à A une fois ouvert. Un ancien partagé : permis à l''administrateur',
          valeur = 'introuvable verrouille commencee enregistree commencee enregistree', valeur);

  -- G. Les limites des recherches ---------------------------------------------
  -- Le compteur du jour est vidé, dans ce script seulement : le rollback rend tout.

  delete from public.usages_ia;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, lea, lea_ordi, true, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, lea, bruno_ordi, true, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, lea_ordi, true, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat');
  -- À part : une même commande ne verrait pas ce qu'elle vient d'écrire.
  valeur := valeur || ' ' || (select count(*) from public.usages_ia);
  insert into resultats (test, reussi, detail)
  values ('Espace verrouillé, ou session d''une autre personne : les mots ne partent pas, rien n''est compté',
          coalesce(valeur = 'verrouille verrouille verrouille 0', false), valeur);
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  valeur := pg_temp.serveur(format(reserver, lea, lea_ordi, true, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Espace ouvert : la recherche de A part', coalesce(valeur = 'reserve', false), coalesce(valeur, 'rien'));

  delete from public.usages_ia;
  insert into public.usages_ia (personne_id, nature)
  select lea, 'recherche' from generate_series(1, 99);
  insert into public.usages_ia (personne_id, nature, cree_le)
  values (lea, 'recherche', date_trunc('day', now(), 'Europe/Paris') - interval '1 second');
  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, lea, lea_ordi, false, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, lea, lea_ordi, false, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('La 100e recherche du jour part, pas la 101e ; celles d''hier et celles de B sont à part',
          coalesce(valeur = 'reserve limite reserve', false), valeur);

  delete from public.usages_ia;
  valeur := pg_temp.serveur(format(reserver, lea, lea_ordi, false, 100, 100, 0.4, 1, 100, 1000));
  appel := (valeur::jsonb ->> 'appel')::uuid;
  autre := concat_ws(' ',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 100, 0.6, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 100, 0.00000001, 1, 100, 1000))::jsonb ->> 'etat');
  autre := autre || ' ' || (select count(*) from public.usages_ia where personne_id = bruno and nature = 'recherche');
  insert into resultats (test, reussi, detail)
  values ('Plafond commun de 1 $ : tout le monde est arrêté, et un refus ne compte pas',
          coalesce(autre = 'reserve limite 1', false), autre);

  perform pg_temp.serveur(format('select public.solder_appel_ia(%L, true, 12, 0.0000024)', appel));
  insert into resultats (test, reussi, detail)
  select 'Le coût réel d''une recherche remplace sa réserve', cout = 0.0000024 and tokens = 12, cout || ' $, ' || tokens
  from public.usages_ia where id = appel;

  delete from public.usages_ia;
  insert into public.usages_ia (personne_id, nature, demandes, tokens) values (lea, 'appel', 99, 29800);
  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 201, 0, 1, 1000, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 200, 0, 1, 100, 99))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 100, 0, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(reserver, bruno, bruno_ordi, false, 100, 100, 0, 1, 100, 1000))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('Les limites de Google, tokens, jour et minute, sont respectées avec les préparations',
          coalesce(valeur = 'occupe limite reserve occupe', false), valeur);

  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, lea, lea_ordi, false, 100, 0, 0, 1, 100, 1000)),
    pg_temp.serveur(format(reserver, lea, lea_ordi, false, 100, 100, -1, 1, 100, 1000)),
    pg_temp.serveur(format(reserver, lea, lea_ordi, null, 100, 100, 0, 1, 100, 1000)),
    pg_temp.serveur(format(reserver, lea, lea_ordi, false, 'null', 100, 0, 1, 100, 1000)));
  insert into resultats (test, reussi, detail)
  values ('Une réserve vide, négative ou incomplète est refusée', valeur = 'REFUS 22023 REFUS 22023 REFUS 22023 REFUS 22023', valeur);
exception when others then
  reset role;
  insert into resultats (test, reussi, detail)
  values ('Le script est allé jusqu''au bout', false, sqlerrm);
end;
$verification$;

select
  numero as "N°",
  case when reussi then 'OK' else 'ÉCHEC' end as "Résultat",
  test as "Test",
  detail as "Détail"
from resultats
order by numero;

rollback;
