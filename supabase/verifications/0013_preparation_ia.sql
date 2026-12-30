-- Vérification de sécurité de la préparation pour l'IA (stories 4.1 et 4.2).
-- À lancer dans le SQL Editor de Supabase, après la migration 0013.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a son propre espace
-- ouvert et ses propres passages, et un administrateur, espace ouvert aussi. Il joue leurs
-- tentatives contre les passages et les usages de A, puis ce que la clé secrète peut faire
-- et ne pas faire, puis les limites. Il affiche « OK » ou « ÉCHEC » pour chaque test,
-- puis ANNULE TOUT (rollback, à la fin).
-- Il n'appelle pas l'IA, ne se connecte à aucun compte et ne contient ni clé, ni mot de
-- passe, ni vrai code. Vos documents ne sont pas touchés.
-- Résultat attendu : « OK » sur les 112 lignes.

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

-- Joue une commande qui ne relit aucune ligne, puis regarde si quelque chose a changé
-- dans les passages ou les usages. Tout est annulé à chaque fois.
create function pg_temp.a_l_aveugle(role_joue text, compte uuid, seance uuid, commande text)
returns text
language plpgsql
as $$
declare
  avant text;
  apres text;
  reponse text;
begin
  select (select md5(string_agg(p::text, ' ' order by p.document_id, p.rang)) from public.passages p)
      || (select md5(string_agg(u::text, ' ' order by u.id)) from public.usages_ia u) into avant;
  begin
    perform set_config('request.jwt.claims', json_strip_nulls(json_build_object(
      'sub', compte, 'role', role_joue, 'session_id', seance))::text, true);
    begin
      execute format('set local role %I', role_joue);
      execute commande;
    exception when others then
      reponse := 'REFUS ' || sqlstate;
    end;
    reset role;
    select (select md5(string_agg(p::text, ' ' order by p.document_id, p.rang)) from public.passages p)
        || (select md5(string_agg(u::text, ' ' order by u.id)) from public.usages_ia u) into apres;
    if avant is distinct from apres then
      reponse := 'données changées';
    end if;
    raise exception 'annuler' using errcode = 'P0999';
  exception when sqlstate 'P0999' then
    null;
  end;
  return reponse;
end;
$$;

-- Deux passages, avec un texte reconnaissable et de faux vecteurs.
create function pg_temp.passages(texte text)
returns jsonb
language sql
as $$
  select jsonb_agg(jsonb_build_object('texte', texte || ' ' || n, 'vecteur',
    (select jsonb_agg(case when i = n then 1 else 0 end) from generate_series(1, 768) as i)))
  from generate_series(1, 2) as n;
$$;

-- Le serveur prépare un document du début à la fin. Rend les étapes.
create function pg_temp.preparer(document uuid, personne uuid, seance uuid, texte text)
returns text
language plpgsql
as $$
declare
  debut jsonb;
begin
  debut := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 1000, true)',
                                  document, personne, seance));
  return (debut ->> 'etat') || coalesce(' ' || pg_temp.serveur(format(
    'select public.enregistrer_preparation(%L, %L, %L, %L)',
    debut ->> 'preparation', personne, seance, pg_temp.passages(texte))), '');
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
  -- Un envoi d'un passage de 100 tokens, sous les vraies limites.
  reserver constant text :=
    'select public.reserver_appel_ia(%L, %L, %L, %s, %s, %s, %s, 100, 30000, %s)';
  essai record;
  valeur text;
  autre text;
  ouvert text;
  verrouille text;
  expire text;
  ailleurs text;
  avant text;
  facturation uuid;
  dossier_a uuid;
  partage_a uuid;
  dossier_b uuid;
  ancien uuid;
  numero uuid;
  appel uuid;
  nombre int;
begin
  if to_regclass('public.passages') is null then
    insert into resultats (test, reussi, detail)
    values ('Les passages existent', false,
            'Lancez d''abord supabase/migrations/0013_preparation_ia.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  insert into resultats (test, reussi)
  select 'La RLS est active sur les passages et les usages', bool_and(relrowsecurity)
  from pg_class where oid in ('public.passages'::regclass, 'public.usages_ia'::regclass);

  select string_agg(r.nom_role || ' ' || t.nom || ' ' || d.droit, ', '
                    order by r.nom_role, t.nom, d.droit)
  into valeur
  from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('passages'), ('usages_ia')) as t (nom),
       (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) as d (droit)
  where has_table_privilege(r.nom_role, 'public.' || t.nom, d.droit)
     or (d.droit in ('SELECT', 'INSERT', 'UPDATE', 'REFERENCES')
         and has_any_column_privilege(r.nom_role, 'public.' || t.nom, d.droit));
  insert into resultats (test, reussi, detail)
  values ('Un seul droit sur les deux tables : lire les passages, une fois connecté',
          coalesce(valeur = 'authenticated passages SELECT', false), coalesce(valeur, 'aucun droit'));

  select string_agg(d.droit, ', ') into valeur
  from (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) as d (droit)
  where has_table_privilege('service_role', 'public.documents', d.droit)
     or (d.droit in ('SELECT', 'INSERT', 'UPDATE')
         and has_any_column_privilege('service_role', 'public.documents', d.droit));
  insert into resultats (test, reussi, detail)
  values ('La clé secrète n''a aucun droit direct sur les documents', valeur is null, coalesce(valeur, 'aucun droit'));

  select string_agg(tablename || ' ' || cmd || ' ' || array_to_string(roles, '+'), ', ' order by tablename, cmd)
  into valeur from pg_policies where schemaname = 'public' and tablename in ('passages', 'usages_ia');
  insert into resultats (test, reussi, detail)
  values ('Une seule règle : lire les passages',
          coalesce(valeur = 'passages SELECT authenticated', false), coalesce(valeur, 'aucune'));

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname)
  into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('attendre_preparation', 'retirer_anciens_passages', 'espace_ouvert_pour',
                      'attendre_son_tour_ia', 'commencer_preparation', 'reserver_appel_ia',
                      'solder_appel_ia', 'enregistrer_preparation', 'echouer_preparation', 'lire_statuts')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('La clé secrète appelle cinq fonctions ; un utilisateur connecté, seulement la lecture des statuts',
          coalesce(valeur = 'authenticated lire_statuts, service_role commencer_preparation, '
                   'service_role echouer_preparation, service_role enregistrer_preparation, '
                   'service_role reserver_appel_ia, service_role solder_appel_ia', false),
          coalesce(valeur, 'personne'));

  insert into resultats (test, reussi)
  select 'Lire les statuts garde les droits de la personne', not prosecdef
  from pg_proc where oid = 'public.lire_statuts(uuid[])'::regprocedure;

  select string_agg(r.nom_role || ' ' || d.droit || ' ' || c.nom, ', ') into valeur
  from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('INSERT'), ('UPDATE')) as d (droit),
       (values ('statut'), ('raison_erreur'), ('preparation'), ('signale_le')) as c (nom)
  where has_column_privilege(r.nom_role, 'public.documents', c.nom, d.droit);
  insert into resultats (test, reussi, detail)
  values ('Personne n''écrit directement un statut', valeur is null, coalesce(valeur, 'aucun droit'));

  insert into resultats (test, reussi)
  select 'Aucune statistique ne permet d''estimer le nombre de dossiers ou de passages',
         bool_and(coalesce(attstattarget, -1) = 0)
  from pg_attribute
  where attrelid in ('public.documents'::regclass, 'public.passages'::regclass)
    and attnum > 0 and not attisdropped;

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
  select id into facturation from public.categories where not reservee limit 1;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, creer);
  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, creer);
  perform pg_temp.jouer('authenticated', chef, chef_ordi, creer);

  dossier_a := pg_temp.jouer('authenticated', lea, lea_ordi,
    'insert into public.documents (titre, texte, visibilite) '
    'values (''Secret de A'', ''Contenu secret'', ''personnel'') returning id');
  partage_a := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) '
    'values (''Partagé de A'', ''Pour tous'', %L) returning id', facturation));
  dossier_b := pg_temp.jouer('authenticated', bruno, bruno_ordi,
    'insert into public.documents (titre, texte, visibilite) '
    'values (''Dossier de B'', ''Contenu de B'', ''personnel'') returning id');
  -- Comme depuis le SQL Editor : personne n'est connecté.
  perform set_config('request.jwt.claims', '', true);
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Ajouté par un script', 'x', facturation) returning id into ancien;

  select string_agg(coalesce(statut, 'aucun'), ' ' order by array_position(
    array[dossier_a, partage_a, dossier_b, ancien], id)) into valeur
  from public.documents where id in (dossier_a, partage_a, dossier_b, ancien);
  insert into resultats (test, reussi, detail)
  values ('Un document ajouté attend sa préparation ; ajouté par un script SQL, il n''a pas de statut',
          valeur = 'en_preparation en_preparation en_preparation aucun', valeur);

  valeur := concat_ws(', ',
    pg_temp.preparer(dossier_a, lea, lea_ordi, 'Secret de A'),
    pg_temp.preparer(partage_a, lea, lea_ordi, 'Partagé de A'),
    pg_temp.preparer(dossier_b, bruno, bruno_ordi, 'Dossier de B'));
  insert into resultats (test, reussi, detail)
  select 'Le serveur prépare un document de A, son dossier, et celui de B',
         valeur = 'commencee enregistree, commencee enregistree, commencee enregistree'
         and count(*) = 3 and bool_and(statut = 'pret'), valeur
  from public.documents where id in (dossier_a, partage_a, dossier_b);

  select string_agg(p::text, ' ' order by p.document_id, p.rang) into avant from public.passages p
  where p.document_id in (dossier_a, partage_a);

  -- C. B, puis l'administrateur, contre A -------------------------------------
  -- Leur propre espace est ouvert. Chaque tentative est jouée deux fois : l'espace
  -- de A ouvert, puis verrouillé. La réponse doit être vide, ou un refus.

  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values
      ('ne lit aucun passage du dossier de A',
       format('select string_agg(texte, '' '') from public.passages where document_id = %L', dossier_a)),
      ('ne trouve aucun passage en cherchant un mot',
       'select nullif(count(*), 0) from public.passages where texte ilike ''%secret%'''),
      ('ne trouve pas le dossier de A par son vecteur',
       format('select string_agg(p.document_id::text, '' '') from (select document_id from public.passages '
              'order by vecteur operator(extensions.<=>) %L::extensions.vector limit 1000) p '
              'where p.document_id = %L',
              pg_temp.passages('x') -> 0 ->> 'vecteur', dossier_a)),
      ('n''apprend pas le statut du dossier de A',
       format('select nullif(public.lire_statuts(array[%L]::uuid[]), ''[]'')', dossier_a)),
      ('ne modifie aucun passage de A',
       format('update public.passages set texte = ''pris'' where document_id = %L returning rang', dossier_a)),
      ('ne modifie pas un passage partagé de A',
       format('update public.passages set texte = ''pris'' where document_id = %L returning rang', partage_a)),
      ('ne supprime aucun passage de A',
       format('delete from public.passages where document_id = %L returning rang', dossier_a)),
      ('n''ajoute aucun passage à un document de A',
       format('insert into public.passages (document_id, rang, texte, vecteur) values (%L, 9, ''x'', %L) returning rang',
              partage_a, pg_temp.passages('x') -> 0 ->> 'vecteur')),
      ('ne relance pas la préparation du dossier de A',
       format('select public.commencer_preparation(%L, %L, %L, 30, true)', dossier_a, lea, lea_ordi)),
      ('ne change pas le statut du dossier de A',
       format('update public.documents set statut = null where id = %L returning id', dossier_a)),
      ('ne lit aucun usage', 'select nullif(count(*), 0) from public.usages_ia'),
      ('n''ajoute aucun usage au nom de A',
       format('insert into public.usages_ia (personne_id, nature) values (%L, ''preparation'') returning id', lea)),
      ('ne modifie aucun usage', 'update public.usages_ia set cout = 0 returning id'),
      ('ne supprime aucun usage', 'delete from public.usages_ia returning id'),
      ('ne vide pas le compteur', 'truncate public.usages_ia')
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

  -- Sans relire aucune ligne : un oubli dans une règle ne peut pas se cacher.
  for essai in
    select j.nom_joueur, j.role_joue, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', 'authenticated', bruno, bruno_ordi),
                 ('L''administrateur', 'authenticated', chef, chef_ordi),
                 ('A', 'authenticated', lea, lea_ordi),
                 ('Un visiteur', 'anon', null, null),
                 ('La clé secrète', 'service_role', null, null))
           as j (nom_joueur, role_joue, joueur, seance),
         (values
      ('ne modifie aucun passage', 'update public.passages set texte = ''pris'''),
      ('ne supprime aucun passage', 'delete from public.passages'),
      ('ne modifie aucun usage', 'update public.usages_ia set cout = 0'),
      ('ne supprime aucun usage', 'delete from public.usages_ia')
    ) as e (nom, commande)
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    valeur := pg_temp.a_l_aveugle(essai.role_joue, essai.joueur, essai.seance, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Directement dans la table : ' || essai.nom_joueur || ' ' || essai.nom,
            coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'rien'));
  end loop;

  for essai in
    select * from (values
      ('anon', 'Un visiteur ne lit aucun passage', 'select count(*) from public.passages'),
      ('anon', 'Un visiteur ne lit aucun usage', 'select count(*) from public.usages_ia'),
      ('anon', 'Un visiteur ne lit aucun statut', format('select public.lire_statuts(array[%L]::uuid[])', partage_a)),
      ('service_role', 'La clé secrète ne lit pas directement les passages', 'select count(*) from public.passages'),
      ('service_role', 'La clé secrète ne lit pas directement les usages', 'select count(*) from public.usages_ia'),
      ('service_role', 'La clé secrète ne lit pas directement les documents', 'select count(*) from public.documents')
    ) as e (role_joue, nom, commande)
  loop
    valeur := pg_temp.jouer(essai.role_joue, null, null, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom, coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'rien'));
  end loop;

  -- Un navigateur connecté essaie d'appeler les fonctions du serveur, pour lui-même.
  for essai in
    select * from (values
      ('commencer une préparation', format('select public.commencer_preparation(%L, %L, %L, 99, true)', dossier_b, bruno, bruno_ordi)),
      ('réserver un appel', format(reserver, gen_random_uuid(), bruno, bruno_ordi, 1, 100, 0.01, 1, 1000)),
      ('solder un appel', format('select public.solder_appel_ia(%L, true, 0, 0)', gen_random_uuid())),
      ('enregistrer des passages', format('select public.enregistrer_preparation(%L, %L, %L, %L)', gen_random_uuid(), bruno, bruno_ordi, pg_temp.passages('x'))),
      ('noter un échec', format('select public.echouer_preparation(%L, ''ia_indisponible'')', gen_random_uuid())),
      ('demander si l''espace de A est ouvert', format('select public.espace_ouvert_pour(%L, %L, %L)', gen_random_uuid(), lea, lea_ordi))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à un utilisateur connecté : ' || essai.nom,
            coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'rien'));
  end loop;

  -- D. A, quand son espace n'est pas ouvert -----------------------------------

  for essai in
    select * from (values
      ('ne lit pas ses propres passages',
       format('select string_agg(texte, '' '') from public.passages where document_id = %L', dossier_a)),
      ('ne compte pas ses passages personnels',
       format('select nullif(count(*), 0) from public.passages where document_id <> %L and texte like ''Secret%%''', partage_a)),
      ('n''apprend pas le statut de son dossier',
       format('select nullif(public.lire_statuts(array[%L]::uuid[]), ''[]'')', dossier_a))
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
            'Verrouillé : ' || coalesce(verrouille, 'rien')
            || ' ; autre appareil : ' || coalesce(ailleurs, 'rien')
            || ' ; après 15 minutes : ' || coalesce(expire, 'rien'));
  end loop;

  -- E. Ce qui est permis ------------------------------------------------------

  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'select string_agg(texte, '' / '' order by rang) from public.passages where document_id = %L', dossier_a));
  insert into resultats (test, reussi, detail)
  values ('Espace ouvert, A lit les passages de son dossier',
          coalesce(valeur = 'Secret de A 1 / Secret de A 2', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select string_agg(texte, '' / '' order by rang) from public.passages where document_id = %L', partage_a));
  insert into resultats (test, reussi, detail)
  values ('B lit les passages d''un document partagé',
          coalesce(valeur = 'Partagé de A 1 / Partagé de A 2', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'select string_agg(s ->> ''statut'', '' '') from jsonb_array_elements(public.lire_statuts(array[%L, %L, %L, %L]::uuid[])) s',
    dossier_a, partage_a, dossier_b, ancien));
  insert into resultats (test, reussi, detail)
  values ('B lit deux statuts : le document partagé et son propre dossier',
          coalesce(valeur = 'pret pret', false), coalesce(valeur, 'rien'));

  -- F. Relancer une préparation, en passant par le serveur --------------------

  update public.documents set statut = 'erreur', raison_erreur = 'ia_indisponible'
  where id in (dossier_a, partage_a);
  select md5(string_agg(d::text, ' ' order by d.id)) into autre from public.documents d
  where d.id in (dossier_a, partage_a);
  for essai in
    select * from (values
      ('B ne relance pas le dossier de A', dossier_a, bruno, bruno_ordi, 'introuvable'),
      ('B, avec la session de A, non plus', dossier_a, bruno, lea_ordi, 'introuvable'),
      ('L''administrateur ne relance pas le dossier de A', dossier_a, chef, chef_ordi, 'introuvable'),
      ('A, depuis un appareil où son espace est verrouillé, non plus', dossier_a, lea, lea_tel, 'verrouille'),
      ('A, avec la session de B, non plus', dossier_a, lea, bruno_ordi, 'verrouille'),
      ('B ne relance pas un document partagé de A', partage_a, bruno, bruno_ordi, 'introuvable'),
      ('Un document absent est introuvable', gen_random_uuid(), lea, lea_ordi, 'introuvable')
    ) as e (nom, document, personne, seance, attendu)
  loop
    valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''',
                                     essai.document, essai.personne, essai.seance));
    insert into resultats (test, reussi, detail)
    values ('Par le serveur : ' || essai.nom, coalesce(valeur = essai.attendu, false), coalesce(valeur, 'rien'));
  end loop;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''',
                                   dossier_a, lea, lea_ordi));
  insert into resultats (test, reussi, detail)
  values ('Par le serveur : A ne relance pas son dossier, espace verrouillé',
          coalesce(valeur = 'verrouille', false), coalesce(valeur, 'rien'));
  select md5(string_agg(d::text, ' ' order by d.id)) into valeur from public.documents d
  where d.id in (dossier_a, partage_a);
  insert into resultats (test, reussi)
  values ('Après ces refus, les documents de A n''ont pas changé', coalesce(valeur = autre, false));

  valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, false) ->> ''etat''',
                                   partage_a, lea, lea_ordi));
  insert into resultats (test, reussi, detail)
  values ('Sans « Réessayer », un document en erreur n''est pas relancé', coalesce(valeur = 'deja', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.preparer(partage_a, chef, chef_ordi, 'Partagé de A');
  insert into resultats (test, reussi, detail)
  values ('L''administrateur relance un document partagé de A', valeur = 'commencee enregistree', valeur);

  -- L'espace se verrouille pendant la préparation : rien ne part, rien n'est écrit.
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  numero := (pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true)',
                                    dossier_a, lea, lea_ordi))::jsonb ->> 'preparation')::uuid;
  valeur := pg_temp.serveur(format(reserver, numero, bruno, lea_ordi, 1, 100, 0.00002, 1, 1000))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Une préparation de A ne continue pas au nom de B', coalesce(valeur = 'verrouille', false), coalesce(valeur, 'rien'));
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  valeur := pg_temp.serveur(format(reserver, numero, lea, lea_ordi, 1, 100, 0.00002, 1, 1000))::jsonb ->> 'etat';
  autre := pg_temp.serveur(format('select public.enregistrer_preparation(%L, %L, %L, %L)',
                                  numero, lea, lea_ordi, pg_temp.passages('Nouveau')));
  select count(*) into nombre from public.passages where document_id = dossier_a and texte like 'Nouveau%';
  insert into resultats (test, reussi, detail)
  values ('Espace verrouillé pendant la préparation : ni envoi à l''IA, ni passage écrit',
          coalesce(valeur = 'verrouille' and autre = 'verrouille' and nombre = 0, false),
          concat_ws(', ', valeur, autre, nombre));

  perform pg_temp.serveur(format('select public.echouer_preparation(%L, ''espace_verrouille'')', numero));
  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('select public.lire_statuts(array[%L]::uuid[]) -> 0 ->> ''raison''', dossier_a));
  insert into resultats (test, reussi, detail)
  values ('Une fois l''espace rouvert, A lit la raison de l''erreur',
          coalesce(valeur = 'espace_verrouille', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.preparer(dossier_a, lea, lea_ordi, 'Secret de A');
  select string_agg(p::text, ' ' order by p.document_id, p.rang) into autre from public.passages p
  where p.document_id in (dossier_a, partage_a);
  insert into resultats (test, reussi, detail)
  values ('Puis il relance, et les passages de A sont ceux du départ',
          coalesce(valeur = 'commencee enregistree' and autre = avant, false), valeur);

  -- G. Un document qui change -------------------------------------------------

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'update public.documents set mots_cles = ''{a}'', categorie_id = categorie_id where id = %L returning statut', partage_a));
  insert into resultats (test, reussi, detail)
  select 'Changer les mots-clés ne relance rien', coalesce(valeur = 'pret', false) and count(*) = 2, coalesce(valeur, 'rien')
  from public.passages where document_id = partage_a;

  for essai in
    select * from (values ('titre', 'titre = ''Autre titre'''), ('texte', 'texte = ''Autre texte''')) as e (nom, changement)
  loop
    perform pg_temp.preparer(partage_a, lea, lea_ordi, 'Partagé de A');
    valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(
      'update public.documents set %s where id = %L returning statut', essai.changement, partage_a));
    insert into resultats (test, reussi, detail)
    select 'Changer le ' || essai.nom || ' retire aussitôt les anciens passages',
           coalesce(valeur = 'en_preparation', false) and count(*) = 0,
           coalesce(valeur, 'rien') || ', passages : ' || count(*)
    from public.passages where document_id = partage_a;
  end loop;

  numero := (pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, false)',
                                    partage_a, lea, lea_ordi))::jsonb ->> 'preparation')::uuid;
  valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''',
                                   partage_a, lea, lea_ordi));
  insert into resultats (test, reussi, detail)
  values ('Deux préparations du même document ne partent pas ensemble', coalesce(valeur = 'deja', false), coalesce(valeur, 'rien'));

  perform pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'update public.documents set texte = ''Encore un autre'' where id = %L returning id', partage_a));
  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, numero, lea, lea_ordi, 1, 100, 0.00002, 1, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format('select public.enregistrer_preparation(%L, %L, %L, %L)',
                           numero, lea, lea_ordi, pg_temp.passages('Périmé'))));
  perform pg_temp.serveur(format('select public.echouer_preparation(%L, ''ia_indisponible'')', numero));
  select statut into autre from public.documents where id = partage_a;
  insert into resultats (test, reussi, detail)
  values ('Le texte a changé pendant la préparation : l''ancienne ne peut plus rien écrire',
          coalesce(valeur = 'depassee depassee' and autre = 'en_preparation', false), valeur || ', ' || autre);

  update public.documents set signale_le = clock_timestamp() - interval '121 seconds' where id = partage_a;
  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(
    'select (s ->> ''statut'') || '' '' || (s ->> ''raison'') from public.lire_statuts(array[%L]::uuid[]) l, jsonb_array_elements(l) s', partage_a));
  insert into resultats (test, reussi, detail)
  values ('Sans nouvelle depuis 2 minutes : « Erreur »', coalesce(valeur = 'erreur interrompue', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.preparer(partage_a, lea, lea_ordi, 'Partagé de A');
  insert into resultats (test, reussi, detail)
  values ('Et « Réessayer » le prépare', valeur = 'commencee enregistree', valeur);

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('delete from public.documents where id = %L returning id', partage_a));
  insert into resultats (test, reussi)
  select 'Supprimer un document supprime ses passages', valeur is not null and count(*) = 0
  from public.passages where document_id = partage_a;

  -- H. Les limites ------------------------------------------------------------
  -- Le compteur du jour est vidé, dans ce script seulement : le rollback rend tout.

  delete from public.usages_ia;
  update public.documents set statut = 'erreur', raison_erreur = 'ia_indisponible'
  where id in (dossier_a, dossier_b);
  insert into public.usages_ia (personne_id, nature)
  select lea, 'preparation' from generate_series(1, 29);
  insert into public.usages_ia (personne_id, nature, cree_le)
  values (lea, 'preparation', date_trunc('day', now(), 'Europe/Paris') - interval '1 second');

  valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true)', dossier_a, lea, lea_ordi));
  numero := (valeur::jsonb ->> 'preparation')::uuid;
  insert into resultats (test, reussi, detail)
  values ('La 30e préparation du jour commence ; celles d''hier ne comptent pas',
          coalesce(valeur::jsonb ->> 'etat' = 'commencee', false), coalesce(valeur::jsonb ->> 'etat', 'rien'));

  perform pg_temp.serveur(format('select public.echouer_preparation(%L, ''ia_indisponible'')', numero));
  valeur := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true) ->> ''etat''', dossier_a, lea, lea_ordi));
  select raison_erreur into autre from public.documents where id = dossier_a;
  insert into resultats (test, reussi, detail)
  values ('La 31e est refusée, et le document dit pourquoi',
          coalesce(valeur = 'limite' and autre = 'limite', false), concat_ws(', ', valeur, autre));

  numero := (pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 30, true)',
                                    dossier_b, bruno, bruno_ordi))::jsonb ->> 'preparation')::uuid;
  insert into resultats (test, reussi)
  values ('B, lui, peut encore préparer un document', numero is not null);

  -- A a presque tout dépensé. B est arrêté aussi, dès que le plafond serait dépassé.
  insert into public.usages_ia (personne_id, nature, cout, cree_le)
  values (lea, 'appel', 0.99, clock_timestamp() - interval '61 seconds');
  if date_trunc('day', clock_timestamp() - interval '61 seconds', 'Europe/Paris')
     <> date_trunc('day', clock_timestamp(), 'Europe/Paris') then
    update public.usages_ia set cree_le = clock_timestamp() where cout = 0.99;
  end if;
  valeur := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, 0.01, 1, 1000));
  appel := (valeur::jsonb ->> 'appel')::uuid;
  autre := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, 0.00000001, 1, 1000));
  insert into resultats (test, reussi, detail)
  values ('Plafond commun : B peut dépenser jusqu''à 1 $ exactement, pas un appel de plus',
          coalesce(valeur::jsonb ->> 'etat' = 'reserve' and autre::jsonb ->> 'etat' = 'limite', false),
          concat_ws(', ', valeur::jsonb ->> 'etat', autre::jsonb ->> 'etat'));
  insert into resultats (test, reussi, detail)
  select 'Un refus du plafond ne compte pas dans les 30 préparations de B', count(*) = 0, count(*) || ' comptée(s)'
  from public.usages_ia where nature = 'preparation' and personne_id = bruno;

  perform pg_temp.serveur(format('select public.solder_appel_ia(%L, true, 40, 0.004)', appel));
  perform pg_temp.serveur(format('select public.solder_appel_ia(%L, true, 0, 0)', appel));
  insert into resultats (test, reussi, detail)
  select 'Le coût réel remplace la réserve, une seule fois', cout = 0.004 and tokens = 40, cout || ' $, ' || tokens
  from public.usages_ia where id = appel;

  valeur := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, 0.00002, 1, 1))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Les demandes du jour de Google sont épuisées : rien ne part', coalesce(valeur = 'limite', false), coalesce(valeur, 'rien'));

  valeur := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 99, 100, 0.00002, 1, 1000))::jsonb ->> 'etat';
  autre := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, 0.00002, 1, 1000));
  insert into resultats (test, reussi, detail)
  values ('100 demandes dans la minute : la suivante attend, 60 secondes au plus',
          coalesce(valeur = 'reserve' and autre::jsonb ->> 'etat' = 'attendre'
                   and (autre::jsonb ->> 'secondes')::int between 1 and 60, false),
          concat_ws(', ', valeur, autre));

  update public.usages_ia set demandes = 1, tokens = 29900 where nature = 'appel';
  delete from public.usages_ia where nature = 'appel' and id <> appel;
  valeur := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 101, 0.00002, 1, 1000))::jsonb ->> 'etat';
  autre := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, 0.00002, 1, 1000))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('30 000 tokens dans la minute : pas un de plus', coalesce(valeur = 'attendre' and autre = 'reserve', false),
          concat_ws(', ', valeur, autre));

  update public.usages_ia set cree_le = clock_timestamp() - interval '61 seconds' where nature = 'appel';
  valeur := pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 100, 30000, 0.00002, 1, 1000))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Une minute plus tard, la place est libre', coalesce(valeur = 'reserve', false), coalesce(valeur, 'rien'));

  valeur := concat_ws(' ',
    pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 0, 100, 0.01, 1, 1000)),
    pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 100, -1, 1, 1000)),
    pg_temp.serveur(format(reserver, numero, bruno, bruno_ordi, 1, 30001, 0.01, 1, 1000)));
  insert into resultats (test, reussi, detail)
  values ('Une réserve vide, négative ou trop grosse est refusée', valeur = 'REFUS 22023 REFUS 22023 REFUS 22023', valeur);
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
