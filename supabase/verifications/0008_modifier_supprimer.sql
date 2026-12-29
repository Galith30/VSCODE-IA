-- Vérification de sécurité : modifier et supprimer ses documents (stories 2.6 et 2.7).
-- À lancer dans le SQL Editor de Supabase, après la migration 0008.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a lui-même des
-- documents, et un administrateur. Il joue les modifications et les suppressions
-- permises, puis les tentatives de B contre A, affiche « OK » ou « ÉCHEC » pour
-- chaque test, puis ANNULE TOUT (rollback, à la fin). Vos documents et vos fichiers
-- ne sont pas touchés.
-- Résultat attendu : « OK » sur les 58 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

-- Joue une commande à la place d'une personne. Une erreur rend « REFUS » et son
-- code, sans rien garder de la commande. Disparaît avec le rollback.
create function pg_temp.jouer(role_joue text, compte uuid, commande text)
returns text
language plpgsql
as $$
declare
  reponse text;
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', compte, 'role', role_joue)::text, true);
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

do $verification$
declare
  lea constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  -- Depuis la migration 0011, l'administrateur gère tous les documents partagés : son
  -- script est le 0011. Ici, le troisième compte est alors un autre collaborateur.
  avec_0011 constant boolean := to_regprocedure('public.est_administrateur()') is not null;
  nom_chef constant text :=
    case when avec_0011 then 'Un autre collaborateur' else 'L''administrateur' end;
  fichier_a constant text := lea || '/' || gen_random_uuid() || '.pdf';
  nouveau_a constant text := lea || '/' || gen_random_uuid() || '.txt';
  seul_a constant text := lea || '/' || gen_random_uuid() || '.pdf';
  fichier_b constant text := bruno || '/' || gen_random_uuid() || '.txt';
  effacer constant text := 'delete from storage.objects where name = %L returning ''fait''';
  voir constant text := 'select count(*) from storage.objects where name = %L';
  essai record;
  valeur text;
  facturation uuid;
  procedures uuid;
  dossiers_clients uuid;
  texte_a uuid;
  pdf_a uuid;
  texte_b uuid;
  txt_b uuid;
  avant text;
  apres text;
begin
  if to_regprocedure('public.fichier_a_effacer(text)') is null then
    insert into resultats (test, reussi, detail)
    values ('Les droits de modifier et de supprimer existent', false,
            'Lancez d''abord supabase/migrations/0008_modifier_supprimer.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  select string_agg(r.nom_role || ' ' || c.column_name, ', ' order by r.nom_role, c.column_name)
  into valeur
  from information_schema.columns c,
       (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where c.table_schema = 'public' and c.table_name = 'documents'
    and has_column_privilege(r.nom_role, 'public.documents', c.column_name, 'UPDATE');
  insert into resultats (test, reussi, detail)
  values ('On modifie seulement le titre, le texte, la catégorie, les mots-clés et le fichier',
          -- La migration 0009 ajoute le nom d'origine du fichier.
          replace(valeur, 'authenticated nom_fichier, ', '')
                 = 'authenticated categorie_id, authenticated fichier, authenticated format, '
                   'authenticated mots_cles, authenticated texte, authenticated titre',
          coalesce(valeur, 'aucun droit'));

  select string_agg(r.nom_role, ', ') into valeur
  from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where has_table_privilege(r.nom_role, 'public.documents', 'DELETE');
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté peut demander une suppression',
          valeur = 'authenticated', coalesce(valeur, 'personne'));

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
  select 'La lecture et la liste gardent les droits de la personne', bool_and(
           not prosecdef
           and has_function_privilege('authenticated', oid, 'EXECUTE')
           and not has_function_privilege('anon', oid, 'EXECUTE')
           and not has_function_privilege('service_role', oid, 'EXECUTE'))
  from pg_proc
  where oid in ('public.lire_document(uuid)'::regprocedure,
                'public.lister_documents(uuid, boolean, integer)'::regprocedure);

  insert into resultats (test, reussi)
  values ('Un visiteur n''appelle pas les nouvelles fonctions ; personne ne change la version',
          has_function_privilege('authenticated', 'public.fichier_a_effacer(text)', 'EXECUTE')
          and not has_function_privilege('anon', 'public.fichier_a_effacer(text)', 'EXECUTE')
          and not has_function_privilege('service_role', 'public.fichier_a_effacer(text)', 'EXECUTE')
          and not has_function_privilege('authenticated', 'public.augmenter_version_document()', 'EXECUTE')
          and not has_function_privilege('anon', 'public.augmenter_version_document()', 'EXECUTE'));

  -- B. Les comptes, les documents et les fichiers -----------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  update public.profils set role = 'administrateur' where id = chef and not avec_0011;
  select id into facturation from public.categories where nom = 'Facturation';
  select id into procedures from public.categories where nom = 'Procédures';
  select id into dossiers_clients from public.categories where reservee;

  insert into storage.objects (bucket_id, name)
  values ('documents', fichier_a), ('documents', nouveau_a), ('documents', seul_a),
         ('documents', fichier_b);
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Texte de A', 'Contenu de A', facturation) returning id into texte_a;
  insert into public.documents (auteur_id, titre, texte, categorie_id, format, fichier)
  values (lea, 'PDF de A', 'Contenu du PDF', facturation, 'pdf', fichier_a) returning id into pdf_a;
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (bruno, 'Texte de B', 'Contenu de B', procedures) returning id into texte_b;
  insert into public.documents (auteur_id, titre, texte, categorie_id, format, fichier)
  values (bruno, 'TXT de B', 'Contenu du TXT', procedures, 'txt', fichier_b) returning id into txt_b;

  -- Supabase interdit d'effacer un fichier par du SQL. On lève cette sécurité, le
  -- temps du script, pour vérifier que nos règles suffisent sans elle.
  perform set_config('storage.allow_delete_query', 'true', true);
  -- Comme pendant un vrai effacement : la situation la plus permissive.
  perform set_config('storage.operation', 'storage.object.delete_many', true);

  -- C. Les tentatives de B, puis de l'administrateur, contre A ----------------

  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = lea)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like lea || '/%')
  into avant;

  for essai in
    select j.nom_joueur, j.joueur, e.nom, e.commande
    from (values ('B', bruno), (nom_chef, chef)) as j (nom_joueur, joueur),
         (values
      ('ne change pas le titre du document de A',
       format('update public.documents set titre = ''pris'' where id = %L returning id', texte_a)),
      ('ne change pas le texte du document de A',
       format('update public.documents set texte = ''pris'' where id = %L returning id', texte_a)),
      ('ne change pas la catégorie du document de A',
       format('update public.documents set categorie_id = %L where id = %L returning id', procedures, texte_a)),
      ('ne remplace pas le fichier du document de A',
       format('update public.documents set format = ''texte'', fichier = null where id = %L returning id', pdf_a)),
      ('ne devient pas l''auteur du document de A',
       format('update public.documents set auteur_id = auth.uid() where id = %L returning id', texte_a)),
      ('ne modifie pas tous les documents d''un coup',
       'with m as (update public.documents set titre = titre where auteur_id <> auth.uid() returning 1) '
       'select nullif(count(*), 0) from m'),
      ('ne supprime pas le document de A',
       format('delete from public.documents where id = %L returning id', texte_a)),
      ('ne supprime pas le PDF de A',
       format('delete from public.documents where id = %L returning id', pdf_a)),
      ('n''efface pas le fichier de A', format(effacer, fichier_a)),
      ('n''efface pas un fichier de A sans document', format(effacer, seul_a)),
      ('ne renomme pas le fichier de A',
       format('update storage.objects set name = auth.uid() || ''/x.pdf'' where name = %L returning id', fichier_a))
    ) as e (nom, commande)
  loop
    -- Aucune ligne touchée : la règle cache la ligne au lieu de donner une erreur.
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('authenticated', bruno,
    format('update public.documents set format = ''pdf'', fichier = %L where id = %L returning id',
           seul_a, texte_b));
  insert into resultats (test, reussi, detail)
  values ('B n''attache pas un fichier de A à son propre document',
          coalesce(valeur = 'REFUS 23514', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', bruno, format(voir, seul_a));
  insert into resultats (test, reussi, detail)
  values ('B ne voit pas un fichier de A sans document, même pendant un effacement',
          valeur = '0', 'Fichiers vus : ' || valeur);

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select public.fichier_a_effacer(%L) or public.fichier_a_effacer(%L)', fichier_a, seul_a));
  insert into resultats (test, reussi, detail)
  values ('B n''apprend rien sur les fichiers de A', coalesce(valeur = 'false', false), coalesce(valeur, 'null'));

  for essai in
    select * from (values
      ('modifie un document',
       format('update public.documents set titre = ''pris'' where id = %L returning id', texte_a)),
      ('supprime un document', format('delete from public.documents where id = %L returning id', texte_a)),
      ('efface un fichier', format(effacer, seul_a))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('anon', null, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à un visiteur : il ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  select (select string_agg(d::text, ' ' order by d.id) from public.documents d where d.auteur_id = lea)
      || (select string_agg(o::text, ' ' order by o.name) from storage.objects o where o.name like lea || '/%')
  into apres;
  insert into resultats (test, reussi)
  values ('Après tout cela, rien n''a changé chez A', coalesce(apres = avant, false));

  -- D. Ce que A peut faire chez lui -------------------------------------------

  valeur := pg_temp.jouer('authenticated', lea,
    format('select (public.lire_document(%L) ->> ''modifiable'') || '' '' || (public.lire_document(%L) ->> ''modifiable'')',
           texte_a, texte_b));
  insert into resultats (test, reussi, detail)
  values ('Un document lu dit s''il est modifiable : oui pour le sien, non pour celui de B',
          coalesce(valeur = 'true false', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea,
    'select bool_and((d ->> ''modifiable'')::boolean = (d ->> ''auteur'' = ''Compte Fictif A'')) '
    'from jsonb_array_elements(public.lister_documents(null, false, 1000) -> ''documents'') as e (d)');
  insert into resultats (test, reussi, detail)
  values ('La liste dit la même chose', coalesce(valeur = 'true', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea,
    format('update public.documents set titre = ''Nouveau titre'', categorie_id = %L, mots_cles = ''{a,b}'' '
           'where id = %L returning version', procedures, texte_a));
  insert into resultats (test, reussi, detail)
  values ('A change le titre, la catégorie et les mots-clés ; la version ne bouge pas',
          coalesce(valeur = '1', false), 'Version : ' || coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea,
    format('update public.documents set texte = ''Nouveau texte'' where id = %L returning version', texte_a));
  insert into resultats (test, reussi, detail)
  values ('A change le texte ; la version augmente',
          coalesce(valeur = '2', false), 'Version : ' || coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select public.lire_document(%L) ->> ''titre'' || '' / '' || (public.lire_document(%L) ->> ''texte'')',
           texte_a, texte_a));
  insert into resultats (test, reussi, detail)
  values ('B lit la nouvelle version',
          coalesce(valeur = 'Nouveau titre / Nouveau texte', false), coalesce(valeur, 'null'));

  for essai in
    select * from (values
      ('un texte vide', 'texte = '' ''', 'REFUS 23514'),
      ('un titre vide', 'titre = '' ''', 'REFUS 23514'),
      ('un sixième mot-clé', 'mots_cles = ''{a,b,c,d,e,f}''', 'REFUS 23514'),
      ('« Dossiers clients »', format('categorie_id = %L', dossiers_clients), 'REFUS 23503'),
      ('un autre auteur', format('auteur_id = %L', bruno), 'REFUS 42501'),
      ('une autre date', 'ajoute_le = ''2000-01-01''', 'REFUS 42501'),
      ('une visibilité « personnel »', 'visibilite = ''personnel''', 'REFUS 42501'),
      ('une version choisie', 'version = 99', 'REFUS 42501')
    ) as e (nom, changement, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', lea,
      format('update public.documents set %s where id = %L returning id', essai.changement, texte_a));
    insert into resultats (test, reussi, detail)
    values ('Refusé même à A pour son document : ' || essai.nom,
            coalesce(valeur = essai.attendu, false), coalesce(valeur, 'aucune ligne'));
  end loop;

  -- E. Remplacer et effacer un fichier ----------------------------------------

  valeur := pg_temp.jouer('authenticated', lea, format(effacer, fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A n''efface pas un fichier encore utilisé par son document',
          valeur is null, coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea,
    format('update public.documents set texte = ''Autre'', format = ''txt'', fichier = %L '
           'where id = %L and fichier = %L returning version', nouveau_a, pdf_a, fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A remplace le fichier de son document',
          coalesce(valeur = '2', false), 'Version : ' || coalesce(valeur, 'aucune ligne'));

  -- Hors d'un effacement : ce que voient un téléchargement ou une liste.
  perform set_config('storage.operation', 'storage.object.sign', true);
  for essai in
    select * from (values
      ('A ne peut plus télécharger l''ancien fichier', lea, fichier_a, '0'),
      ('B non plus', bruno, fichier_a, '0'),
      ('B peut télécharger le nouveau', bruno, nouveau_a, '1')
    ) as e (nom, compte, chemin, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', essai.compte, format(voir, essai.chemin));
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur = essai.attendu, 'Fichiers vus : ' || valeur);
  end loop;
  perform set_config('storage.operation', 'storage.object.delete_many', true);

  valeur := pg_temp.jouer('authenticated', lea, format(effacer, fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A efface l''ancien fichier', coalesce(valeur = 'fait', false), coalesce(valeur, 'aucune ligne'));

  -- F. Supprimer --------------------------------------------------------------

  valeur := pg_temp.jouer('authenticated', lea,
    format('delete from public.documents where id = %L returning fichier', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('A supprime son document, et la base rend le nom de son fichier',
          coalesce(valeur = nouveau_a, false), coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', bruno, format('select public.lire_document(%L)', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('B ne trouve plus ce document', valeur is null, coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', lea, format(effacer, nouveau_a));
  insert into resultats (test, reussi, detail)
  values ('A efface le fichier du document supprimé', coalesce(valeur = 'fait', false), coalesce(valeur, 'aucune ligne'));

  insert into resultats (test, reussi)
  select 'Chez B, rien n''a changé',
         count(*) = 2 and min(version) = 1 and max(version) = 1
         and exists (select 1 from storage.objects where name = fichier_b)
  from public.documents
  where (id = texte_b and texte = 'Contenu de B') or (id = txt_b and fichier = fichier_b);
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
