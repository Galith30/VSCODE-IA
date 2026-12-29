-- Vérification de la recherche et de l'administration (stories 2.10, 2.11 et 2.12).
-- À lancer dans le SQL Editor de Supabase, après la migration 0011.
--
-- Le script crée quatre comptes fictifs : A ; B, un collaborateur ; un administrateur ;
-- et D, qui n'a que des dossiers personnels. Il joue les tentatives de B et de
-- l'administrateur contre les dossiers personnels de A, l'espace de A ouvert puis
-- verrouillé ; puis ce que l'administrateur peut faire ; puis la recherche en français.
-- Il affiche « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne contient ni mot de passe, ni vrai code. Vos
-- documents, vos catégories et vos fichiers ne sont pas touchés.
-- Résultat attendu : « OK » sur les 121 lignes.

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
  perform set_config('request.jwt.claims', json_build_object(
    'sub', compte, 'role', role_joue, 'session_id', seance)::text, true);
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

-- Joue une commande depuis le SQL Editor, sans aucune règle d'accès.
create function pg_temp.forcer(commande text)
returns text
language plpgsql
as $$
begin
  execute commande;
  return 'accepté';
exception when others then
  return 'REFUS ' || sqlstate;
end;
$$;

-- Joue une commande qui ne relit aucune ligne, puis regarde si les dossiers personnels
-- de A ont changé. Une commande qui relit ses lignes subit aussi la règle de lecture :
-- elle cacherait un oubli dans les autres règles. Tout est annulé à chaque fois.
create function pg_temp.a_l_aveugle(compte uuid, seance uuid, cible uuid, commande text)
returns text
language plpgsql
as $$
declare
  avant text;
  reponse text;
begin
  select string_agg(d::text, ' ' order by d.id) into avant
  from public.documents d where d.auteur_id = cible and d.visibilite = 'personnel';
  begin
    perform set_config('request.jwt.claims', json_build_object(
      'sub', compte, 'role', 'authenticated', 'session_id', seance)::text, true);
    begin
      set local role authenticated;
      execute commande;
    exception when others then
      reponse := 'REFUS ' || sqlstate;
    end;
    reset role;
    if avant is distinct from (
      select string_agg(d::text, ' ' order by d.id)
      from public.documents d where d.auteur_id = cible and d.visibilite = 'personnel'
    ) then
      reponse := 'dossiers de A changés';
    end if;
    raise exception 'annuler' using errcode = 'P0999';
  exception when sqlstate 'P0999' then
    null;
  end;
  return reponse;
end;
$$;

do $verification$
declare
  lea constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  dina constant uuid := gen_random_uuid();
  lea_ordi constant uuid := gen_random_uuid();
  lea_tel constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  -- De fausses preuves : le script ne connaît aucun vrai code.
  creer constant text := 'select public.creer_espace(repeat(''a'', 64)) ->> ''etat''';
  ouvrir constant text := 'select public.ouvrir_espace(repeat(''a'', 64)) ->> ''etat''';
  verrouiller constant text := 'select public.verrouiller_espace() ->> ''etat''';
  -- Un mot inventé, pour ne trouver que les documents du script.
  partout constant text := 'select nullif((public.chercher_documents(''zorgluba'', %L, null, %L, 1000) ->> ''total'')::int, %s)';
  fichier_secret constant text := lea || '/' || gen_random_uuid() || '.pdf';
  fichier_partage constant text := lea || '/' || gen_random_uuid() || '.pdf';
  fichier_nouveau constant text := lea || '/' || gen_random_uuid() || '.txt';
  fichier_rate constant text := lea || '/' || gen_random_uuid() || '.txt';
  fichier_dina constant text := dina || '/' || gen_random_uuid() || '.pdf';
  effacer constant text := 'delete from storage.objects where name = %L returning ''fait''';
  -- Sans relire le fichier : sinon la règle de lecture cacherait un oubli dans l'autre.
  deposer constant text :=
    'with depot as (insert into storage.objects (bucket_id, name, owner_id) '
    'values (''documents'', %L, auth.uid()::text)) select ''déposé''';
  essai record;
  valeur text;
  ouvert text;
  verrouille text;
  expire text;
  ailleurs text;
  facturation uuid;
  procedures uuid;
  dossiers_clients uuid;
  nouvelle uuid;
  dossier_a uuid;
  pdf_secret uuid;
  partage_a uuid;
  pdf_partage uuid;
  avant text;
  avant_dina text;
begin
  if to_regprocedure('public.chercher_documents(text, text, uuid, boolean, integer)') is null then
    insert into resultats (test, reussi, detail)
    values ('La recherche existe', false,
            'Lancez d''abord supabase/migrations/0011_recherche_administration.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  for essai in
    select t.nom_table, r.nom_role,
           case when r.nom_role = 'authenticated' and t.nom_table = 'categories'
                then 'DELETE, SELECT' else '' end as attendu
    from (values ('categories'), ('fichiers_liberes')) as t (nom_table),
         (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.' || essai.nom_table, d.droit);
    insert into resultats (test, reussi, detail)
    values ('Droits sur ' || essai.nom_table || ' : ' || essai.nom_role,
            valeur = essai.attendu,
            'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));
  end loop;

  -- Les droits donnés colonne par colonne n'apparaissent pas ci-dessus.
  select string_agg(r.nom_role || ' ' || d.droit || ' ' || c.table_name || '.' || c.column_name,
                    ', ' order by r.nom_role, d.droit, c.table_name, c.column_name)
  into valeur
  from information_schema.columns c,
       (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit)
  where c.table_schema = 'public'
    and (c.table_name in ('categories', 'fichiers_liberes')
         or (c.table_name = 'documents'
             and c.column_name in ('recherche', 'modifie_par', 'modifie_le', 'auteur_id', 'espace_id')))
    and has_column_privilege(r.nom_role, 'public.' || c.table_name, c.column_name, d.droit);
  insert into resultats (test, reussi, detail)
  values ('On écrit seulement le nom d''une catégorie ; jamais « modifié par », ni l''auteur',
          coalesce(valeur = 'authenticated INSERT categories.nom, authenticated UPDATE categories.nom', false),
          coalesce(valeur, 'aucun droit'));

  insert into resultats (test, reussi)
  select 'La RLS est active sur les documents, les catégories et les fichiers', bool_and(relrowsecurity)
  from pg_class
  where oid in ('public.documents'::regclass, 'public.categories'::regclass,
                'public.fichiers_liberes'::regclass, 'storage.objects'::regclass);

  -- Une règle de plus, ajoutée à la main, pourrait ouvrir les documents à tous.
  select string_agg(nombre || ' ' || tablename || ' ' || cmd || ' ' || roles, ', ' order by tablename, cmd)
  into valeur
  from (
    select tablename, cmd, array_to_string(roles, '+') as roles, count(*) as nombre
    from pg_policies
    where (schemaname = 'public' and tablename in ('documents', 'categories', 'fichiers_liberes'))
       or (schemaname = 'storage' and tablename in ('objects', 'buckets'))
    group by 1, 2, 3
  ) as r;
  insert into resultats (test, reussi, detail)
  values ('Les règles d''accès sont celles prévues, et aucune autre',
          coalesce(valeur =
            '1 categories DELETE authenticated, 1 categories INSERT authenticated, '
            '1 categories SELECT authenticated, 1 categories UPDATE authenticated, '
            '1 documents DELETE authenticated, 1 documents INSERT authenticated, '
            '1 documents SELECT authenticated, 1 documents UPDATE authenticated, '
            '1 objects DELETE authenticated, 2 objects INSERT authenticated, '
            '2 objects SELECT authenticated', false),
          coalesce(valeur, 'aucune'));

  insert into resultats (test, reussi)
  select 'La recherche, les listes et la lecture gardent les droits de la personne', bool_and(not prosecdef)
  from pg_proc
  where oid in ('public.chercher_documents(text, text, uuid, boolean, integer)'::regprocedure,
                'public.extraire_passage(text, tsquery, tsquery, timestamptz)'::regprocedure,
                'public.surligner(text, tsquery)'::regprocedure,
                'public.compter_par_categorie()'::regprocedure,
                'public.est_administrateur()'::regprocedure,
                'public.lister_documents(uuid, boolean, integer)'::regprocedure,
                'public.lister_dossiers_personnels(integer)'::regprocedure,
                'public.lire_document(uuid)'::regprocedure);

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname)
  into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('chercher_documents', 'extraire_passage', 'compter_par_categorie',
                      'est_administrateur', 'fichier_a_effacer', 'noter_fichier_libere',
                      'noter_modification_document', 'lister_documents', 'lire_document',
                      'surligner')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté appelle les fonctions ; personne n''appelle les déclencheurs',
          coalesce(valeur = 'authenticated chercher_documents, authenticated compter_par_categorie, '
                   'authenticated est_administrateur, authenticated extraire_passage, '
                   'authenticated fichier_a_effacer, authenticated lire_document, '
                   'authenticated lister_documents, authenticated surligner', false),
          coalesce(valeur, 'personne'));

  insert into resultats (test, reussi)
  select 'Aucune statistique ne permet d''estimer le nombre de dossiers personnels',
         bool_and(coalesce(attstattarget, -1) = 0)
         and not exists (select 1 from pg_stats
                         where schemaname = 'public' and tablename = 'documents')
  from pg_attribute
  where attrelid = 'public.documents'::regclass and attnum > 0 and not attisdropped;

  -- B. Les comptes, les espaces et les documents ------------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}'),
    (dina, 'authenticated', 'authenticated',
     'verification-d-' || dina || '@example.invalid', '{"nom": "Compte Fictif D"}');
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (lea_tel, lea, now(), now()),
         (bruno_ordi, bruno, now(), now()), (chef_ordi, chef, now(), now());
  update public.profils set role = 'administrateur' where id = chef;
  select id into facturation from public.categories where not reservee order by nom limit 1;
  select id into dossiers_clients from public.categories where reservee;
  insert into public.categories (nom) values ('Zorgluba procédures') returning id into procedures;

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', lea, lea_ordi, creer),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, creer),
    pg_temp.jouer('authenticated', chef, chef_ordi, creer));
  insert into public.espaces_personnels (proprietaire_id, empreinte_code) values (dina, 'fictive');
  insert into resultats (test, reussi, detail)
  values ('A, B et l''administrateur ouvrent chacun leur espace',
          valeur = 'ouvert ouvert ouvert', valeur);

  insert into storage.objects (bucket_id, name, owner_id)
  values ('documents', fichier_secret, lea), ('documents', fichier_partage, lea),
         ('documents', fichier_dina, dina);
  insert into public.documents (auteur_id, titre, texte, mots_cles, visibilite)
  values (lea, 'Zorgluba secret de A', 'Contenu secret zorgluba', '{zorgluba}', 'personnel')
  returning id into dossier_a;
  insert into public.documents (auteur_id, titre, texte, visibilite, format, fichier, nom_fichier)
  values (lea, 'PDF secret', 'zorgluba secret du PDF', 'personnel', 'pdf', fichier_secret, 'secret.pdf')
  returning id into pdf_secret;
  insert into public.documents (auteur_id, titre, texte, visibilite, format, fichier, nom_fichier)
  values (dina, 'Dossier secret de D', 'zorgluba', 'personnel', 'pdf', fichier_dina, 'secret.pdf');
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Partagé de A', 'Un texte zorgluba pour tous', facturation) returning id into partage_a;
  insert into public.documents (auteur_id, titre, texte, categorie_id, format, fichier, nom_fichier)
  values (lea, 'PDF zorgluba partagé de A', 'Pour tous', facturation, 'pdf', fichier_partage, 'guide.pdf')
  returning id into pdf_partage;

  -- Supabase interdit d'effacer un fichier par du SQL. On lève cette sécurité, le
  -- temps du script, pour vérifier que nos règles suffisent sans elle.
  perform set_config('storage.allow_delete_query', 'true', true);
  -- Pendant un effacement : la situation la plus permissive pour les fichiers.
  perform set_config('storage.operation', 'storage.object.delete_many', true);

  select string_agg(d::text, ' ' order by d.id) into avant
  from public.documents d where d.auteur_id = lea and d.visibilite = 'personnel';
  select string_agg(d::text, ' ' order by d.id) into avant_dina
  from public.documents d where d.auteur_id = dina;

  -- C. B, puis l'administrateur, contre les dossiers personnels de A ----------
  -- Leur propre espace est ouvert, et vide. Chaque tentative est jouée deux fois :
  -- l'espace de A ouvert, puis verrouillé. La réponse doit être vide, ou un refus.

  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values
      ('cherche partout : deux documents partagés, rien de plus', format(partout, 'partage', false, 2)),
      ('cherche dans son espace : rien de A', format(partout, 'personnel', false, 0)),
      ('ne voit ni titre, ni extrait secret (partagés)',
       'select nullif(public.chercher_documents(''zorgluba'', ''partage'')::text ilike ''%secret%'', false)'),
      ('ne voit ni titre, ni extrait secret (son espace)',
       'select nullif(public.chercher_documents(''secret'', ''personnel'')::text ilike ''%secret%'', false)'),
      ('ne trouve pas un mot qui est seulement dans un dossier personnel',
       'select nullif((public.chercher_documents(''zorgluba secret'', ''partage'') ->> ''total'')::int, 0)'),
      ('n''obtient rien avec la catégorie « Dossiers clients »',
       format('select nullif((public.chercher_documents(''zorgluba'', ''partage'', %L) ->> ''total'')::int, 0)',
              dossiers_clients)),
      ('n''obtient rien avec une portée inventée',
       'select public.chercher_documents(''zorgluba'', ''tout'')'),
      ('ne lit pas les mots préparés pour la recherche',
       format('select recherche from public.documents where id = %L', dossier_a)),
      ('ne compte aucun dossier par les mots préparés',
       'select nullif(count(*), 0) from public.documents '
       'where recherche @@ to_tsquery(''simple'', ''secret'')'),
      ('ne voit aucun nombre pour « Dossiers clients »',
       format('select c ->> ''nombre'' from jsonb_array_elements(public.compter_par_categorie()) as c '
              'where c ->> ''id'' = %L', dossiers_clients)),
      ('n''ouvre pas le dossier de A', format('select public.lire_document(%L)', dossier_a)),
      ('ne modifie pas le dossier de A',
       format('update public.documents set titre = ''pris'' where id = %L returning id', dossier_a)),
      ('ne supprime pas le dossier de A',
       format('delete from public.documents where id = %L returning id', dossier_a)),
      ('ne remplace pas le fichier du dossier de A',
       format('update public.documents set format = ''texte'', fichier = null, nom_fichier = null '
              'where id = %L returning id', pdf_secret)),
      ('ne partage pas le dossier de A',
       format('update public.documents set visibilite = ''partage'' where id = %L returning id', dossier_a)),
      ('ne télécharge et n''efface pas le fichier personnel de A', format(effacer, fichier_secret)),
      ('n''apprend rien sur le fichier personnel de A',
       format('select nullif(public.fichier_a_effacer(%L), false)', fichier_secret)),
      ('ne dépose rien chez D, qui n''a que des dossiers personnels',
       format(deposer, dina || '/' || gen_random_uuid() || '.txt')),
      ('ne lit pas la liste des fichiers libérés', 'select count(*) from public.fichiers_liberes')
    ) as e (nom, commande)
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    ouvert := pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande);
    perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
    verrouille := pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom,
            coalesce(ouvert, 'REFUS 42501') = 'REFUS 42501'
            and coalesce(verrouille, 'REFUS 42501') = 'REFUS 42501',
            'Espace de A ouvert : ' || coalesce(ouvert, 'rien')
            || ' ; verrouillé : ' || coalesce(verrouille, 'rien'));
  end loop;

  -- Les commandes sans relecture ne passent que par une seule règle.
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values
      ('ne modifie aucun dossier de A', 'update public.documents set titre = ''pris'''),
      ('ne supprime aucun dossier de A', 'delete from public.documents')
    ) as e (nom, commande)
  loop
    valeur := pg_temp.a_l_aveugle(essai.joueur, essai.seance, lea, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Sans relire : ' || essai.nom_joueur || ' ' || essai.nom,
            coalesce(valeur, 'REFUS 42501') = 'REFUS 42501', coalesce(valeur, 'rien'));
  end loop;

  for essai in
    select * from (values
      ('cherche un document', 'select public.chercher_documents(''zorgluba'', ''partage'')'),
      ('demande les catégories', 'select public.compter_par_categorie()'),
      ('crée une catégorie', 'insert into public.categories (nom) values (''Zorgluba visiteur'')'),
      ('supprime une catégorie', format('delete from public.categories where id = %L', procedures))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('anon', null, null, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à un visiteur : il ' || essai.nom,
            coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'accepté'));
  end loop;

  -- D. A cherche --------------------------------------------------------------

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select (r ->> ''total'') || '' '' || (r #>> ''{documents,0,titre}'') '
    'from public.chercher_documents(''zorgluba'', ''personnel'') as r');
  insert into resultats (test, reussi, detail)
  values ('Espace ouvert, A trouve ses deux dossiers, et celui qui a le mot dans son titre d''abord',
          coalesce(valeur = '2 Zorgluba secret de A', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(partout, 'partage', false, -1));
  insert into resultats (test, reussi, detail)
  values ('Même espace ouvert, la bibliothèque partagée ne donne pas les dossiers de A',
          coalesce(valeur = '2', false), coalesce(valeur, 'null'));

  valeur := concat_ws(' ', pg_temp.jouer('authenticated', lea, lea_ordi, format(partout, 'partage', true, -1)),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format(partout, 'partage', true, -1)));
  insert into resultats (test, reussi, detail)
  values ('« Mes documents » : A trouve ses deux documents partagés, B aucun',
          valeur = '2 0', valeur);

  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  verrouille := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select public.chercher_documents(''zorgluba'', ''personnel'')');
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  ailleurs := pg_temp.jouer('authenticated', lea, lea_tel,
    'select public.chercher_documents(''zorgluba'', ''personnel'')');
  update public.ouvertures_espace set derniere_activite = now() - interval '15 minutes'
  where session_id = lea_ordi;
  expire := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select public.chercher_documents(''zorgluba'', ''personnel'')');
  insert into resultats (test, reussi, detail)
  values ('Espace verrouillé, ouvert ailleurs ou après 15 minutes : A ne trouve rien, pas même « 0 »',
          verrouille is null and ailleurs is null and expire is null,
          'Verrouillé : ' || coalesce(verrouille, 'rien') || ' ; autre appareil : '
          || coalesce(ailleurs, 'rien') || ' ; après 15 minutes : ' || coalesce(expire, 'rien'));

  -- E. B contre les documents partagés de A -----------------------------------

  for essai in
    select * from (values
      ('ne modifie pas le document partagé de A',
       format('update public.documents set titre = ''pris'' where id = %L returning id', partage_a)),
      ('ne change pas sa catégorie',
       format('update public.documents set categorie_id = %L where id = %L returning id', procedures, partage_a)),
      ('ne supprime pas le document partagé de A',
       format('delete from public.documents where id = %L returning id', partage_a)),
      ('ne dépose pas de fichier dans le dossier de A',
       format(deposer, fichier_nouveau)),
      ('n''efface pas le fichier partagé de A', format(effacer, fichier_partage)),
      ('ne crée pas de catégorie',
       'insert into public.categories (nom) values (''Zorgluba de B'') returning id'),
      ('ne renomme pas une catégorie',
       format('update public.categories set nom = ''Zorgluba pris'' where id = %L returning id', procedures)),
      ('ne supprime pas une catégorie',
       format('delete from public.categories where id = %L returning id', procedures)),
      ('ne devient pas administrateur',
       'update public.profils set role = ''administrateur'' where id = auth.uid() returning id'),
      ('n''est pas vu comme administrateur', 'select nullif(public.est_administrateur(), false)')
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('B ' || essai.nom, coalesce(valeur, 'REFUS 42501') = 'REFUS 42501', coalesce(valeur, 'rien'));
  end loop;

  -- F. L'administrateur et les documents partagés -----------------------------

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(
    'select concat_ws('' '', public.lire_document(%L) ->> ''modifiable'', '
    '(select bool_and((d ->> ''modifiable'')::boolean) from jsonb_array_elements('
    'public.chercher_documents(''zorgluba'', ''partage'') -> ''documents'') as d))', partage_a))
    || ' ' || pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select public.lire_document(%L) ->> ''modifiable''', partage_a));
  insert into resultats (test, reussi, detail)
  values ('Un document partagé de A est modifiable par l''administrateur, pas par B',
          coalesce(valeur = 'true t false', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(
    'update public.documents set titre = titre where id = %L returning coalesce(modifie_par::text, ''personne'')',
    partage_a));
  insert into resultats (test, reussi, detail)
  values ('Enregistrer sans rien changer ne note aucune modification',
          coalesce(valeur = 'personne', false), coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(
    'update public.documents set titre = ''Corrigé'', texte = ''Texte zorgluba corrigé'', categorie_id = %L '
    'where id = %L returning version', procedures, partage_a))
    || ' ' || pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select concat_ws('' '', d ->> ''titre'', d ->> ''auteur'', d ->> ''modifie_par'') '
    'from public.lire_document(%L) as d', partage_a));
  insert into resultats (test, reussi, detail)
  values ('L''administrateur modifie le document de A : A reste l''auteur, « modifié par » est noté',
          coalesce(valeur = '2 Corrigé Compte Fictif A Compte Fictif C', false), coalesce(valeur, 'aucune ligne'));

  for essai in
    select * from (values
      ('prendre la place de l''auteur', 'auteur_id = auth.uid()', 'REFUS 42501'),
      ('choisir qui a modifié', format('modifie_par = %L', bruno), 'REFUS 42501'),
      ('rendre le document personnel', 'visibilite = ''personnel''', 'REFUS 42501'),
      ('le ranger dans « Dossiers clients »', format('categorie_id = %L', dossiers_clients), 'REFUS 23503'),
      ('lui donner un fichier de D', format('format = ''pdf'', fichier = %L, nom_fichier = ''x.pdf''', fichier_dina),
       'REFUS 23514')
    ) as e (nom, changement, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', chef, chef_ordi,
      format('update public.documents set %s where id = %L returning id', essai.changement, partage_a));
    insert into resultats (test, reussi, detail)
    values ('Refusé à l''administrateur : ' || essai.nom,
            coalesce(valeur = essai.attendu, false), coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(
    'update public.documents set nom_fichier = ''autre.pdf'' where id = %L returning modifie_par', pdf_partage));
  insert into resultats (test, reussi, detail)
  values ('Changer seulement le nom du fichier est noté aussi',
          coalesce(valeur = chef::text, false), coalesce(valeur, 'personne'));

  -- Le fichier d'un document partagé, comme le fait l'application : déposer, changer le
  -- document, puis effacer l'ancien.
  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', chef, chef_ordi, format(deposer, fichier_nouveau)),
    pg_temp.jouer('authenticated', chef, chef_ordi, format(deposer, fichier_rate)));
  insert into resultats (test, reussi, detail)
  values ('L''administrateur dépose un fichier chez l''auteur d''un document partagé',
          valeur = 'déposé déposé', valeur);

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(effacer, fichier_rate));
  insert into resultats (test, reussi, detail)
  values ('Il efface un fichier qu''il vient de déposer pour rien',
          coalesce(valeur = 'fait', false), coalesce(valeur, 'aucune ligne'));

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', chef, chef_ordi, format(
      'update public.documents set format = ''txt'', fichier = %L, nom_fichier = ''guide.txt'' '
      'where id = %L returning version', fichier_nouveau, pdf_partage)),
    coalesce(pg_temp.jouer('authenticated', bruno, bruno_ordi, format(effacer, fichier_partage)), 'rien'),
    pg_temp.jouer('authenticated', chef, chef_ordi, format(effacer, fichier_partage)));
  insert into resultats (test, reussi, detail)
  values ('Il remplace le fichier du document de A, puis efface l''ancien ; B ne peut pas l''effacer',
          valeur = '2 rien fait', valeur);

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(effacer, fichier_nouveau));
  insert into resultats (test, reussi, detail)
  values ('Il n''efface pas un fichier encore utilisé, même déposé par lui',
          valeur is null, coalesce(valeur, 'aucune ligne'));

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', chef, chef_ordi, format(
      'delete from public.documents where id = %L returning ''supprimé''', pdf_partage)),
    pg_temp.jouer('authenticated', chef, chef_ordi, format(effacer, fichier_nouveau)));
  insert into resultats (test, reussi, detail)
  values ('Il supprime le document partagé de A et son fichier', valeur = 'supprimé fait', valeur);

  -- A supprime un dossier personnel : l'administrateur n'a toujours aucun droit dessus.
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  begin
    ouvert := pg_temp.jouer('authenticated', lea, lea_ordi,
      format('delete from public.documents where id = %L returning ''supprimé''', pdf_secret));
    valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(effacer, fichier_secret));
    raise exception 'annuler' using errcode = 'P0999';
  exception when sqlstate 'P0999' then
    null;
  end;
  insert into resultats (test, reussi, detail)
  values ('Le fichier d''un dossier personnel supprimé par A n''est pas visible de l''administrateur',
          coalesce(ouvert = 'supprimé', false) and valeur is null, coalesce(valeur, 'rien'));

  -- G. L'administrateur et les catégories -------------------------------------

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi,
    'insert into public.categories (nom) values (''Zorgluba été'') returning id');
  insert into resultats (test, reussi, detail)
  values ('L''administrateur crée une catégorie', coalesce(valeur !~ 'REFUS', false), coalesce(valeur, 'null'));
  if valeur !~ 'REFUS' then nouvelle := valeur::uuid; end if;

  for essai in
    select * from (values
      ('créer une catégorie qui ne diffère que par les accents et les majuscules',
       'insert into public.categories (nom) values (''ZORGLUBA  ETE'') returning id', 'REFUS 23505'),
      ('donner à une catégorie un nom déjà pris',
       format('update public.categories set nom = ''zorgluba ete'' where id = %L returning id', procedures), 'REFUS 23505'),
      ('créer une catégorie réservée',
       'insert into public.categories (nom, reservee) values (''Zorgluba x'', true) returning id', 'REFUS 42501'),
      ('rendre une catégorie réservée',
       format('update public.categories set reservee = true where id = %L returning id', nouvelle), 'REFUS 42501'),
      ('renommer « Dossiers clients »',
       format('update public.categories set nom = ''Zorgluba y'' where id = %L returning id', dossiers_clients), null),
      ('supprimer « Dossiers clients »',
       format('delete from public.categories where id = %L returning id', dossiers_clients), null),
      ('supprimer une catégorie qui contient un document',
       format('delete from public.categories where id = %L returning id', procedures), 'REFUS 23503'),
      ('laisser un nom vide',
       format('update public.categories set nom = ''  '' where id = %L returning id', nouvelle), 'REFUS 23514')
    ) as e (nom, commande, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', chef, chef_ordi, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à l''administrateur : ' || essai.nom,
            valeur is not distinct from essai.attendu, coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('authenticated', chef, chef_ordi,
    'select string_agg((c ->> ''nom'') || '' '' || (c ->> ''nombre''), '', '' order by c ->> ''nom'') '
    'from jsonb_array_elements(public.compter_par_categorie()) as c where c ->> ''nom'' like ''Zorgluba%''');
  insert into resultats (test, reussi, detail)
  values ('Chaque catégorie donne son nombre de documents partagés',
          coalesce(valeur = 'Zorgluba procédures 1, Zorgluba été 0', false)
          or coalesce(valeur = 'Zorgluba été 0, Zorgluba procédures 1', false), coalesce(valeur, 'null'));

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', chef, chef_ordi, format(
      'update public.categories set nom = ''Zorgluba Été'' where id = %L returning ''renommée''', nouvelle)),
    pg_temp.jouer('authenticated', chef, chef_ordi, format(
      'delete from public.categories where id = %L returning ''supprimée''', nouvelle)));
  insert into resultats (test, reussi, detail)
  values ('Il renomme une catégorie, puis la supprime quand elle est vide',
          valeur = 'renommée supprimée', valeur);

  -- H. Le français ------------------------------------------------------------
  -- Chaque ligne ajoute un document partagé, puis le cherche avec un autre mot.

  for essai in
    select * from (values
      ('les accents', 'Procédure de congé', 'procedure conge', true),
      ('les majuscules', 'RELANCE DES IMPAYÉS', 'relance impayés', true),
      ('le singulier avec le pluriel', 'Les factures des sociétés', 'facture société', true),
      ('le pluriel avec le singulier', 'Un numéro, un lieu, un employé', 'numéros lieux employés', true),
      ('les pluriels en « aux »', 'Travaux, journaux et baux', 'travail journal bail', true),
      ('les pluriels des mots courts', 'Les élus et leurs amis', 'élu ami', true),
      ('« crédits », « forfaits » et « loyers »', 'Un crédit, un forfait, un loyer', 'crédits forfaits loyers', true),
      ('« loi » ne donne pas « loyer »', 'Le loyer du bureau', 'loi', false),
      ('la même famille de mots', 'Comment facturer un client', 'facturation', true),
      ('l''apostrophe et le tiret', 'L’équipe rédige un compte-rendu', 'équipe compte rendu', true),
      ('des mots dans le désordre', 'Le contrat est signé par le client', 'client contrat', true),
      ('un des deux mots manque', 'Un contrat type', 'contrat facture', false),
      ('un début de mot', 'La facturation annuelle', 'factu', false),
      ('« Anne » ne donne pas « année »', 'Le bilan des années', 'Anne', false),
      ('seulement des petits mots', 'Le contrat de la société', 'le de la', false),
      ('une recherche vide', 'Un contrat', '', false),
      ('des signes seulement', 'Un contrat', ''' & | ! :* <-> ( " \ %', false)
    ) as e (nom, texte, question, attendu)
  loop
    insert into public.documents (auteur_id, titre, texte, categorie_id)
    values (lea, 'Essai', essai.texte, procedures) returning id into nouvelle;
    valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
      'select (public.chercher_documents(%L, ''partage'', %L, false, 1000) -> ''documents'') @> '
      'jsonb_build_array(jsonb_build_object(''id'', %L))', essai.question, procedures, nouvelle));
    insert into resultats (test, reussi, detail)
    values ('Français : ' || essai.nom || case when essai.attendu then ' : trouvé' else ' : rien' end,
            coalesce(valeur::boolean = essai.attendu, false),
            essai.texte || ' / ' || essai.question);
    delete from public.documents where id = nouvelle;
  end loop;

  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Long', repeat('Un début sans intérêt. ', 500) || 'Le zorglubon est ici. ' || repeat('Une fin. ', 500),
          procedures);
  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi,
    'select string_agg(m ->> ''texte'', '','') || '' '' || (max(length(r #>> ''{documents,0,extrait}'')) < 20000) '
    'from public.chercher_documents(''zorglubons'', ''partage'') as r, '
    'jsonb_array_elements(r #> ''{documents,0,extrait}'') as m where (m ->> ''trouve'')::boolean');
  insert into resultats (test, reussi, detail)
  values ('Le passage donné contient le mot trouvé, même au milieu d''un long texte',
          coalesce(valeur = 'zorglubon true', false), coalesce(valeur, 'null'));

  insert into public.documents (auteur_id, titre, texte, mots_cles, categorie_id)
  values (lea, 'Guide du zygomar', 'Un texte sans ce mot', array['budget', 'Zygomars 2027'], procedures);
  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi,
    'select concat_ws('' '', (select string_agg(m ->> ''texte'', '','') from jsonb_array_elements(d -> ''titre_trouve'') as m '
    'where (m ->> ''trouve'')::boolean), (select string_agg(m ->> ''texte'', '''') from jsonb_array_elements('
    'd -> ''mots_cles_trouves'') as m), (d -> ''extrait'') @> ''[{"trouve": true}]'') '
    'from (select public.chercher_documents(''zygomars'', ''partage'') #> ''{documents,0}'') as t (d)');
  insert into resultats (test, reussi, detail)
  values ('Un mot du titre ou d''un mot-clé est montré',
          coalesce(valeur = 'zygomar Zygomars 2027 f', false), coalesce(valeur, 'null'));

  -- I. À la fin ---------------------------------------------------------------

  select string_agg(d::text, ' ' order by d.id) into valeur
  from public.documents d where d.auteur_id = lea and d.visibilite = 'personnel';
  insert into resultats (test, reussi)
  values ('Après tout cela, aucun dossier personnel de A n''a changé', coalesce(valeur = avant, false));
  select string_agg(d::text, ' ' order by d.id) into valeur
  from public.documents d where d.auteur_id = dina;
  insert into resultats (test, reussi)
  values ('Et ceux de D non plus', coalesce(valeur = avant_dina, false));
  select count(*)::text into valeur from storage.objects where name in (fichier_secret, fichier_dina);
  insert into resultats (test, reussi, detail)
  values ('Les fichiers personnels de A et de D sont toujours là', valeur = '2', 'Fichiers : ' || valeur);
exception when others then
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
