-- Vérification de sécurité des dossiers clients personnels (stories 2.8 et 2.9).
-- À lancer dans le SQL Editor de Supabase, après la migration 0010.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a son propre
-- espace ouvert et son propre dossier, et un administrateur, espace ouvert aussi. Il
-- joue les tentatives de B et de l'administrateur contre A, l'espace de A ouvert puis
-- verrouillé, puis ce que A peut faire et ne pas faire. Il affiche « OK » ou « ÉCHEC »
-- pour chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne contient ni mot de passe, ni vrai code. Vos
-- documents et vos fichiers ne sont pas touchés.
-- Résultat attendu : « OK » sur les 95 lignes.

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
  lea_ordi constant uuid := gen_random_uuid();
  lea_tel constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  -- De fausses preuves : le script ne connaît aucun vrai code.
  creer constant text := 'select public.creer_espace(repeat(''a'', 64)) ->> ''etat''';
  ouvrir constant text := 'select public.ouvrir_espace(repeat(''a'', 64)) ->> ''etat''';
  verrouiller constant text := 'select public.verrouiller_espace() ->> ''etat''';
  ranger constant text :=
    'insert into public.documents (titre, texte, visibilite) '
    'values (''Dossier'', ''x'', ''personnel'') returning id';
  fichier_a constant text := lea || '/' || gen_random_uuid() || '.pdf';
  nouveau_a constant text := lea || '/' || gen_random_uuid() || '.txt';
  fichier_b constant text := bruno || '/' || gen_random_uuid() || '.pdf';
  essai record;
  valeur text;
  ouvert text;
  verrouille text;
  expire text;
  ailleurs text;
  facturation uuid;
  dossiers_clients uuid;
  espace_a uuid;
  dossier_a uuid;
  pdf_a uuid;
  partage_a uuid;
  dossier_b uuid;
  partages text;
  avant text;
  avant_b text;
begin
  if to_regprocedure('public.document_verrouille(uuid)') is null then
    insert into resultats (test, reussi, detail)
    values ('Les dossiers personnels existent', false,
            'Lancez d''abord supabase/migrations/0010_documents_personnels.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  select string_agg(r.nom_role || ' ' || d.droit || ' ' || c.nom, ', '
                    order by r.nom_role, d.droit, c.nom)
  into valeur
  from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit),
       (values ('visibilite'), ('espace_id'), ('auteur_id')) as c (nom)
  where has_column_privilege(r.nom_role, 'public.documents', c.nom, d.droit);
  insert into resultats (test, reussi, detail)
  values ('La visibilité se choisit à l''ajout seulement ; personne n''écrit l''espace ni l''auteur',
          valeur = 'authenticated INSERT visibilite', coalesce(valeur, 'aucun droit'));

  -- Une règle de plus, ajoutée à la main, pourrait ouvrir les documents à tous.
  select string_agg(schemaname || ' ' || cmd || ' ' || array_to_string(roles, '+'), ', '
                    order by schemaname, cmd)
  into valeur
  from pg_policies
  where ((schemaname = 'public' and tablename = 'documents')
     or (schemaname = 'storage' and tablename in ('objects', 'buckets')))
    -- Le dépôt par l'administrateur vient de la migration 0011, qui a son script.
    and policyname <> 'Documents : l''administrateur dépose chez l''auteur d''un partagé';
  insert into resultats (test, reussi, detail)
  values ('Quatre règles pour les documents, quatre pour les fichiers, aucune autre',
          valeur = 'public DELETE authenticated, public INSERT authenticated, '
                   'public SELECT authenticated, public UPDATE authenticated, '
                   'storage DELETE authenticated, storage INSERT authenticated, '
                   'storage SELECT authenticated, storage SELECT authenticated',
          coalesce(valeur, 'aucune'));

  insert into resultats (test, reussi)
  select 'La RLS est active sur les documents et les fichiers', bool_and(relrowsecurity)
  from pg_class
  where oid in ('public.documents'::regclass, 'storage.objects'::regclass);

  insert into resultats (test, reussi)
  select 'Les listes et la lecture gardent les droits de la personne', bool_and(not prosecdef)
  from pg_proc
  where oid in ('public.lire_document(uuid)'::regprocedure,
                'public.lister_documents(uuid, boolean, integer)'::regprocedure,
                'public.lister_dossiers_personnels(integer)'::regprocedure);

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname)
  into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('lister_dossiers_personnels', 'document_verrouille',
                      'ranger_document_personnel', 'refuser_changement_visibilite')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté appelle les deux nouvelles fonctions',
          valeur = 'authenticated document_verrouille, authenticated lister_dossiers_personnels',
          coalesce(valeur, 'personne'));

  insert into resultats (test, reussi)
  select 'Aucune statistique ne permet d''estimer le nombre de dossiers',
         bool_and(coalesce(attstattarget, -1) = 0)
         and not exists (select 1 from pg_stats
                         where schemaname = 'public' and tablename = 'documents'
                           and attname in ('visibilite', 'auteur_id', 'espace_id', 'reservee'))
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
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (lea_tel, lea, now(), now()),
         (bruno_ordi, bruno, now(), now()), (chef_ordi, chef, now(), now());
  update public.profils set role = 'administrateur' where id = chef;
  select id into facturation from public.categories where nom = 'Facturation';
  select id into dossiers_clients from public.categories where reservee;

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, ranger);
  insert into resultats (test, reussi, detail)
  values ('Sans espace créé, aucun dossier personnel ne s''ajoute',
          coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'null'));

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', lea, lea_ordi, creer),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, creer),
    pg_temp.jouer('authenticated', chef, chef_ordi, creer));
  insert into resultats (test, reussi, detail)
  values ('A, B et l''administrateur ouvrent chacun leur espace',
          valeur = 'ouvert ouvert ouvert', valeur);
  select id into espace_a from public.espaces_personnels where proprietaire_id = lea;

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, ranger);
  insert into resultats (test, reussi, detail)
  select 'Espace ouvert, A ajoute un dossier : la base remplit l''auteur, l''espace et la catégorie',
         count(*) = 1, coalesce(valeur, 'null')
  from public.documents
  where id::text = valeur and auteur_id = lea and espace_id = espace_a
    and visibilite = 'personnel' and categorie_id = dossiers_clients;

  insert into storage.objects (bucket_id, name)
  values ('documents', fichier_a), ('documents', nouveau_a), ('documents', fichier_b);
  insert into public.documents (auteur_id, titre, texte, visibilite)
  values (lea, 'Secret de A', 'Contenu secret de A', 'personnel') returning id into dossier_a;
  insert into public.documents (auteur_id, titre, texte, visibilite, format, fichier, nom_fichier)
  values (lea, 'PDF secret de A', 'Contenu secret du PDF', 'personnel', 'pdf', fichier_a, 'client.pdf')
  returning id into pdf_a;
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Partagé de A', 'Pour tous', facturation) returning id into partage_a;
  insert into public.documents (auteur_id, titre, texte, visibilite, format, fichier)
  values (bruno, 'Dossier de B', 'Contenu de B', 'personnel', 'pdf', fichier_b)
  returning id into dossier_b;

  -- Supabase interdit d'effacer un fichier par du SQL. On lève cette sécurité, le
  -- temps du script, pour vérifier que nos règles suffisent sans elle.
  perform set_config('storage.allow_delete_query', 'true', true);

  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = lea)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like lea || '/%')
  into avant;
  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = bruno)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like bruno || '/%')
  into avant_b;

  -- C. B, puis l'administrateur, contre A -------------------------------------
  -- Leur propre espace est ouvert. Chaque tentative est jouée deux fois : l'espace
  -- de A ouvert, puis verrouillé. La réponse doit être vide, ou un refus.

  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values
      ('ne lit pas le dossier de A',
       format('select titre || texte from public.documents where id = %L', dossier_a)),
      ('ne compte aucun dossier d''un autre',
       'select nullif(count(*), 0) from public.documents '
       'where visibilite = ''personnel'' and auteur_id <> auth.uid()'),
      ('ne trouve rien en cherchant un mot du dossier',
       'select nullif(count(*), 0) from public.documents where titre || texte ilike ''%secret%'''),
      ('n''ouvre pas le dossier par son adresse',
       format('select public.lire_document(%L)', dossier_a)),
      ('ne le voit pas dans la bibliothèque',
       'select nullif(public.lister_documents(null, false, 1000)::text ilike ''%secret%'', false)'),
      ('ne le voit pas dans son propre espace',
       'select nullif(public.lister_dossiers_personnels(1000)::text ilike ''%secret%'', false)'),
      ('n''apprend pas que ce dossier existe',
       format('select nullif(public.document_verrouille(%L), false)', dossier_a)),
      ('ne télécharge pas le fichier de A',
       format('select id from storage.objects where name = %L', fichier_a)),
      ('n''efface pas le fichier de A',
       format('delete from storage.objects where name = %L returning id', fichier_a)),
      ('n''apprend rien sur le fichier de A',
       format('select nullif(public.fichier_a_effacer(%L), false)', fichier_a)),
      ('ne modifie pas le dossier de A',
       format('update public.documents set titre = ''pris'' where id = %L returning id', dossier_a)),
      ('ne remplace pas le fichier du dossier de A',
       format('update public.documents set format = ''texte'', fichier = null, nom_fichier = null '
              'where id = %L returning id', pdf_a)),
      ('ne partage pas le dossier de A',
       format('update public.documents set visibilite = ''partage'' where id = %L returning id', dossier_a)),
      ('ne devient pas l''auteur du dossier de A',
       format('update public.documents set auteur_id = auth.uid() where id = %L returning id', dossier_a)),
      ('ne modifie pas tous les dossiers d''un coup',
       'with m as (update public.documents set titre = titre '
       'where auteur_id <> auth.uid() and visibilite = ''personnel'' returning 1) '
       'select nullif(count(*), 0) from m'),
      ('ne supprime pas le dossier de A',
       format('delete from public.documents where id = %L returning id', dossier_a)),
      ('ne supprime pas tous les dossiers d''un coup',
       'with m as (delete from public.documents '
       'where auteur_id <> auth.uid() and visibilite = ''personnel'' returning 1) '
       'select nullif(count(*), 0) from m'),
      ('ne range rien dans l''espace de A',
       format('insert into public.documents (titre, texte, visibilite, espace_id) '
              'values (''x'', ''x'', ''personnel'', %L) returning id', espace_a)),
      ('n''ajoute rien au nom de A',
       format('insert into public.documents (titre, texte, visibilite, auteur_id) '
              'values (''x'', ''x'', ''personnel'', %L) returning id', lea)),
      ('n''est jamais considéré comme entré dans l''espace de A',
       format('select nullif(public.espace_est_ouvert(%L), false)', espace_a))
    ) as e (nom, commande)
  loop
    -- Pendant un effacement : la situation la plus permissive pour les fichiers.
    perform set_config('storage.operation', 'storage.object.delete_many', true);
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

  for essai in
    select * from (values
      ('lit un dossier', format('select titre from public.documents where id = %L', dossier_a)),
      ('demande si un dossier existe', format('select public.document_verrouille(%L)', dossier_a)),
      ('demande une liste', 'select public.lister_dossiers_personnels(10)'),
      ('ajoute un dossier', ranger),
      ('télécharge un fichier',
       format('select id from storage.objects where name = %L', fichier_a))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('anon', null, null, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à un visiteur : il ' || essai.nom,
            coalesce(valeur, 'REFUS 42501') = 'REFUS 42501', coalesce(valeur, 'rien'));
  end loop;

  -- D. A, quand son espace n'est pas ouvert -----------------------------------
  -- Trois cas : espace verrouillé ; ouvert, mais sur un autre appareil ; ouvert, mais
  -- sans activité depuis 15 minutes.

  for essai in
    select * from (values
      ('ne lit pas son dossier',
       format('select titre from public.documents where id = %L', dossier_a), null),
      ('ne compte pas ses dossiers',
       'select nullif(count(*), 0) from public.documents where visibilite = ''personnel''', null),
      ('n''ouvre pas son dossier par son adresse',
       format('select public.lire_document(%L)', dossier_a), null),
      ('n''a ni liste ni nombre, pas même « 0 »', 'select public.lister_dossiers_personnels(10)', null),
      ('apprend seulement que ce dossier est à lui, et verrouillé',
       format('select public.document_verrouille(%L)', dossier_a), 'true'),
      ('ne télécharge pas son fichier',
       format('select id from storage.objects where name = %L', fichier_a), null),
      ('n''efface pas son fichier',
       format('delete from storage.objects where name = %L returning id', fichier_a), null),
      ('ne modifie pas son dossier',
       format('update public.documents set titre = ''x'' where id = %L returning id', dossier_a), null),
      ('ne supprime pas son dossier',
       format('delete from public.documents where id = %L returning id', dossier_a), null),
      ('n''ajoute pas de dossier', ranger, 'REFUS 42501')
    ) as e (nom, commande, attendu)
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
            verrouille is not distinct from essai.attendu
            and ailleurs is not distinct from essai.attendu
            and expire is not distinct from essai.attendu,
            'Verrouillé : ' || coalesce(verrouille, 'rien')
            || ' ; autre appareil : ' || coalesce(ailleurs, 'rien')
            || ' ; après 15 minutes : ' || coalesce(expire, 'rien'));
  end loop;

  -- Les commandes sans relecture. B et l'administrateur, l'espace de A ouvert ; puis A
  -- lui-même, son espace verrouillé.
  for essai in
    select j.nom_joueur, j.joueur, j.seance, j.etat, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi, ouvrir), ('L''administrateur', chef, chef_ordi, ouvrir),
                 ('A, espace verrouillé,', lea, lea_ordi, verrouiller))
           as j (nom_joueur, joueur, seance, etat),
         (values
      ('ne modifie aucun dossier de A', 'update public.documents set titre = ''pris'''),
      ('ne supprime aucun dossier de A', 'delete from public.documents'),
      ('n''ajoute rien chez A',
       'insert into public.documents (titre, texte, visibilite) values (''x'', ''x'', ''personnel'')')
    ) as e (nom, commande)
    where j.joueur = lea or e.nom <> 'n''ajoute rien chez A'
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, essai.etat);
    valeur := pg_temp.a_l_aveugle(essai.joueur, essai.seance, lea, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Sans relire : ' || essai.nom_joueur || ' ' || essai.nom,
            coalesce(valeur, 'REFUS 42501') = 'REFUS 42501', coalesce(valeur, 'rien'));
  end loop;

  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = lea)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like lea || '/%')
  into valeur;
  insert into resultats (test, reussi)
  values ('Après tout cela, rien n''a changé chez A', coalesce(valeur = avant, false));

  -- La bibliothèque ne doit pas changer selon l'état de l'espace : la différence
  -- donnerait le nombre de dossiers.
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  partages := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select md5(public.lister_documents(null, false, 1000)::text)');

  -- E. A, espace ouvert -------------------------------------------------------

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  insert into resultats (test, reussi, detail)
  values ('A rouvre son espace avec son code', valeur = 'ouvert', coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select md5(public.lister_documents(null, false, 1000)::text)');
  insert into resultats (test, reussi)
  values ('La bibliothèque partagée est la même, espace ouvert ou verrouillé',
          coalesce(valeur = partages, false));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    'select (l ->> ''total'') || '' '' || jsonb_array_length(l -> ''documents'') || '' '' '
    '|| (select string_agg(distinct d ->> ''auteur'', '','') from jsonb_array_elements(l -> ''documents'') as e (d)) '
    'from public.lister_dossiers_personnels(2) as l');
  insert into resultats (test, reussi, detail)
  values ('A retrouve ses trois dossiers, et seulement les siens',
          coalesce(valeur = '3 2 Compte Fictif A', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('select (l ->> ''texte'') || '' / '' || (l ->> ''visibilite'') || '' / '' || (l ->> ''modifiable'') '
           'from public.lire_document(%L) as l', dossier_a));
  insert into resultats (test, reussi, detail)
  values ('A lit son dossier',
          coalesce(valeur = 'Contenu secret de A / personnel / true', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('select concat_ws('' '', public.document_verrouille(%L), public.document_verrouille(%L), '
           'public.document_verrouille(%L), public.document_verrouille(gen_random_uuid()))',
           dossier_a, partage_a, dossier_b));
  insert into resultats (test, reussi, detail)
  values ('« Verrouillé » répond non : dossier ouvert, document partagé, dossier de B, dossier absent',
          coalesce(valeur = 'f f f f', false), coalesce(valeur, 'null'));

  perform set_config('storage.operation', 'storage.object.sign', true);
  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('select count(*) from storage.objects where name in (%L, %L)', fichier_a, fichier_b));
  insert into resultats (test, reussi, detail)
  values ('A peut télécharger son fichier, pas celui de B', valeur = '1', 'Fichiers vus : ' || valeur);
  perform set_config('storage.operation', 'storage.object.delete_many', true);

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('insert into public.documents (titre, texte, visibilite, categorie_id) '
           'values (''x'', ''x'', ''personnel'', %L) returning id', facturation));
  insert into resultats (test, reussi, detail)
  values ('Un dossier personnel ne va pas dans une catégorie partagée',
          coalesce(valeur = 'REFUS 23503', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('insert into public.documents (titre, texte, visibilite, categorie_id) '
           'values (''x'', ''x'', ''partage'', %L) returning id', dossiers_clients));
  insert into resultats (test, reussi, detail)
  values ('Un document partagé ne va pas dans « Dossiers clients »',
          coalesce(valeur = 'REFUS 23503', false), coalesce(valeur, 'null'));

  -- F. Une visibilité définitive ----------------------------------------------

  for essai in
    select * from (values
      ('partager son dossier personnel', dossier_a, 'visibilite = ''partage''', 'REFUS 42501'),
      ('le sortir de son espace', dossier_a, 'visibilite = ''partage'', espace_id = null', 'REFUS 42501'),
      ('le donner à B', dossier_a, format('auteur_id = %L', bruno), 'REFUS 42501'),
      ('le mettre dans une catégorie partagée', dossier_a, format('categorie_id = %L', facturation), 'REFUS 23503'),
      ('rendre personnel un document partagé', partage_a, 'visibilite = ''personnel''', 'REFUS 42501'),
      ('mettre un document partagé dans son espace', partage_a, format('espace_id = %L', espace_a), 'REFUS 42501')
    ) as e (nom, document, changement, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
      format('update public.documents set %s where id = %L returning id', essai.changement, essai.document));
    insert into resultats (test, reussi, detail)
    values ('Refusé à A, espace ouvert : ' || essai.nom,
            coalesce(valeur = essai.attendu, false), coalesce(valeur, 'aucune ligne'));
  end loop;

  for essai in
    select * from (values
      ('un dossier personnel ne devient pas partagé',
       format('update public.documents set visibilite = ''partage'', espace_id = null, categorie_id = %L '
              'where id = %L', facturation, dossier_a)),
      ('un document partagé ne devient pas personnel',
       format('update public.documents set visibilite = ''personnel'', espace_id = %L, categorie_id = %L '
              'where id = %L', espace_a, dossiers_clients, partage_a)),
      ('un dossier ne change pas d''auteur',
       format('update public.documents set auteur_id = %L where id = %L', bruno, dossier_a))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.forcer(essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Même depuis le SQL Editor, ' || essai.nom, valeur in ('REFUS 23514', 'REFUS 23503'), valeur);
  end loop;

  -- G. Modifier, remplacer et supprimer ---------------------------------------

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('update public.documents set titre = ''Nouveau titre'', texte = ''Nouveau texte'', mots_cles = ''{a}'' '
           'where id = %L returning version || '' '' || visibilite', dossier_a));
  insert into resultats (test, reussi, detail)
  values ('A modifie son dossier : la version augmente, il reste personnel',
          coalesce(valeur = '2 personnel', false), coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('update public.documents set texte = ''Autre'', format = ''txt'', fichier = %L, nom_fichier = ''client.txt'' '
           'where id = %L and fichier = %L returning version', nouveau_a, pdf_a, fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A remplace le fichier de son dossier',
          coalesce(valeur = '2', false), 'Version : ' || coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('delete from storage.objects where name = %L returning ''fait''', fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A efface l''ancien fichier', coalesce(valeur = 'fait', false), coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('delete from public.documents where id = %L returning fichier', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('A supprime son dossier, et la base rend le nom de son fichier',
          coalesce(valeur = nouveau_a, false), coalesce(valeur, 'aucune ligne'));

  -- L'espace se verrouille juste après la suppression : le fichier doit partir quand même.
  perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
  valeur := pg_temp.jouer('authenticated', lea, lea_ordi,
    format('delete from storage.objects where name = %L returning ''fait''', nouveau_a));
  insert into resultats (test, reussi, detail)
  values ('A efface le fichier du dossier supprimé, même si son espace vient de se verrouiller',
          coalesce(valeur = 'fait', false), coalesce(valeur, 'aucune ligne'));

  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = bruno)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like bruno || '/%')
  into valeur;
  insert into resultats (test, reussi)
  values ('Chez B, rien n''a changé', coalesce(valeur = avant_b, false));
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
