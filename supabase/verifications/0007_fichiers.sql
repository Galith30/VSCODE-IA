-- Vérification de sécurité des fichiers importés (stories 2.4 et 2.5).
-- À lancer dans le SQL Editor de Supabase, après la migration 0007.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a lui-même un
-- fichier, et un administrateur. Il joue les dépôts, les lectures et les tentatives
-- de B contre A, affiche « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT
-- (rollback, à la fin). Il écrit seulement des lignes provisoires : aucun vrai
-- fichier n'est envoyé, et vos fichiers ne sont pas touchés.
-- Il marche avant et après la migration 0008, qui permet à l'auteur seul de modifier
-- et d'effacer. Résultat attendu : « OK » sur les 43 lignes.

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
  seul_a constant text := lea || '/' || gen_random_uuid() || '.pdf';
  fichier_b constant text := bruno || '/' || gen_random_uuid() || '.txt';
  -- Comme le service de Supabase : le dépôt ne relit pas la ligne qu'il écrit.
  deposer constant text :=
    'with depot as (insert into storage.objects (bucket_id, name) values (%L, %L)) '
    'select ''fait''';
  ajouter constant text :=
    'insert into public.documents (titre, texte, categorie_id, format, fichier) '
    'values (''T'', ''t'', %L, %L, %L) returning id';
  essai record;
  valeur text;
  procedures uuid;
  document_a uuid;
  avant text;
  apres text;
begin
  if not exists (select 1 from storage.buckets where id = 'documents')
     or not exists (
       select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'documents'
         and column_name = 'fichier') then
    insert into resultats (test, reussi, detail)
    values ('L''espace de stockage et les colonnes existent', false,
            'Lancez d''abord supabase/migrations/0007_fichiers.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  insert into resultats (test, reussi, detail)
  select 'L''espace de stockage « documents » est privé', public is false,
         'Public : ' || coalesce(public::text, 'inconnu')
  from storage.buckets where id = 'documents';

  insert into resultats (test, reussi, detail)
  select 'Il accepte 20 Mo au maximum, et seulement PDF, TXT et Markdown',
         file_size_limit = 20971520
         and allowed_mime_types @> array['application/pdf', 'text/plain', 'text/markdown']
         and cardinality(allowed_mime_types) = 3,
         coalesce(file_size_limit::text, 'sans limite') || ' octets, '
         || coalesce(array_to_string(allowed_mime_types, ', '), 'tous les formats')
  from storage.buckets where id = 'documents';

  insert into resultats (test, reussi)
  select 'La RLS est active sur les fichiers et les espaces de stockage', bool_and(relrowsecurity)
  from pg_class
  where oid in ('storage.objects'::regclass, 'storage.buckets'::regclass);

  -- Une règle de plus, ajoutée à la main, pourrait ouvrir l'espace à tous.
  select string_agg(tablename || ' ' || cmd || ' ' || array_to_string(roles, '+'), ', '
                    order by tablename, cmd)
  into valeur
  from pg_policies
  where schemaname = 'storage' and tablename in ('objects', 'buckets')
    -- Le dépôt par l'administrateur vient de la migration 0011, qui a son script.
    and policyname <> 'Documents : l''administrateur dépose chez l''auteur d''un partagé';
  insert into resultats (test, reussi, detail)
  values ('Les règles des fichiers sont celles prévues, pour un utilisateur connecté',
          coalesce(valeur, '') in (
            'objects INSERT authenticated, objects SELECT authenticated',
            -- Avec la migration 0008 : effacer, et voir un fichier pendant son effacement.
            'objects DELETE authenticated, objects INSERT authenticated, '
            'objects SELECT authenticated, objects SELECT authenticated'),
          'Règles trouvées : ' || coalesce(valeur, 'aucune'));

  select string_agg(r.nom_role || ' ' || d.droit || ' ' || c.nom, ', ' order by c.nom, d.droit)
  into valeur
  from (values ('format'), ('fichier')) as c (nom),
       (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('SELECT'), ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit)
  where has_column_privilege(r.nom_role, 'public.documents', c.nom, d.droit)
    -- Remplacer son fichier vient de la migration 0008, qui a son script.
    and not (r.nom_role = 'authenticated' and d.droit = 'UPDATE');
  insert into resultats (test, reussi, detail)
  values ('Le format et le fichier : écrits et lus par un utilisateur connecté seulement',
          valeur = 'authenticated INSERT fichier, authenticated SELECT fichier, '
                   'authenticated INSERT format, authenticated SELECT format',
          coalesce(valeur, 'aucun droit'));

  insert into resultats (test, reussi)
  select 'La lecture d''un document garde les droits de la personne',
         not prosecdef
         and has_function_privilege('authenticated', oid, 'EXECUTE')
         and not has_function_privilege('anon', oid, 'EXECUTE')
         and not has_function_privilege('service_role', oid, 'EXECUTE')
  from pg_proc where oid = 'public.lire_document(uuid)'::regprocedure;

  -- B. Les dépôts permis ------------------------------------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  update public.profils set role = 'administrateur' where id = chef and not avec_0011;
  select id into procedures from public.categories where nom = 'Procédures';

  for essai in
    select * from (values
      ('A dépose un PDF dans son dossier', lea, fichier_a),
      ('A dépose un second PDF, sans document', lea, seul_a),
      ('B dépose un TXT dans son dossier', bruno, fichier_b)
    ) as e (nom, compte, chemin)
  loop
    valeur := pg_temp.jouer('authenticated', essai.compte,
      format(deposer, 'documents', essai.chemin));
    insert into resultats (test, reussi, detail)
    values (essai.nom, coalesce(valeur = 'fait', false), coalesce(valeur, 'null'));
  end loop;

  valeur := pg_temp.jouer('authenticated', lea, format(ajouter, procedures, 'pdf', fichier_a));
  insert into resultats (test, reussi, detail)
  values ('A ajoute le document de son PDF', valeur not like 'REFUS%', valeur);
  if valeur like 'REFUS%' then return; end if;
  document_a := valeur::uuid;

  valeur := pg_temp.jouer('authenticated', bruno, format(ajouter, procedures, 'txt', fichier_b));
  insert into resultats (test, reussi, detail)
  values ('B ajoute le document de son TXT', valeur not like 'REFUS%', valeur);

  valeur := pg_temp.jouer('authenticated', bruno,
    format('insert into public.documents (titre, texte, categorie_id) '
           'values (''T'', ''t'', %L) returning format || coalesce(fichier, '''')', procedures));
  insert into resultats (test, reussi, detail)
  values ('Un texte collé s''ajoute toujours, sans fichier',
          coalesce(valeur = 'texte', false), coalesce(valeur, 'null'));

  -- C. La lecture suit le document --------------------------------------------

  for essai in
    select * from (values
      ('B lit le fichier du document partagé de A', bruno, fichier_a, '1'),
      ('B ne lit pas le fichier de A qui n''a pas de document', bruno, seul_a, '0'),
      (nom_chef || ' non plus', chef, seul_a, '0'),
      ('A non plus : un fichier sans document n''est lisible par personne', lea, seul_a, '0')
    ) as e (nom, compte, chemin, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', essai.compte,
      format('select count(*) from storage.objects where bucket_id = ''documents'' and name = %L',
             essai.chemin));
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur = essai.attendu, 'Fichiers vus : ' || valeur);
  end loop;

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select public.lire_document(%L) ->> ''format''', document_a));
  insert into resultats (test, reussi, detail)
  values ('B lit le format du document de A', coalesce(valeur = 'pdf', false), coalesce(valeur, 'null'));

  -- D. Les ajouts refusés -----------------------------------------------------

  for essai in
    select * from (values
      ('B n''utilise pas le fichier de A sans document', 'pdf', seul_a),
      ('B n''utilise pas le fichier d''un document de A', 'pdf', fichier_a),
      ('Un PDF sans fichier est refusé', 'pdf', null),
      ('Un texte collé avec un fichier est refusé', 'texte', bruno || '/' || gen_random_uuid() || '.txt'),
      ('Un format qui n''est pas celui du fichier est refusé', 'pdf', bruno || '/' || gen_random_uuid() || '.txt'),
      ('Un format Word est refusé', 'docx', bruno || '/' || gen_random_uuid() || '.docx'),
      ('Deux documents ne partagent pas le même fichier', 'txt', fichier_b)
    ) as e (nom, format_essaye, chemin)
  loop
    valeur := pg_temp.jouer('authenticated', bruno,
      format(ajouter, procedures, essai.format_essaye, essai.chemin));
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur like 'REFUS 23%', coalesce(valeur, 'null'));
  end loop;

  for essai in
    select * from (values
      ('B ne dépose pas dans le dossier de A', 'documents', lea || '/' || gen_random_uuid() || '.pdf'),
      ('B ne dépose pas hors de tout dossier', 'documents', gen_random_uuid() || '.pdf'),
      ('B ne passe pas chez A avec « .. »', 'documents', bruno || '/../' || lea || '/' || gen_random_uuid() || '.pdf'),
      ('B ne dépose pas une page web', 'documents', bruno || '/' || gen_random_uuid() || '.html')
    ) as e (nom, espace, chemin)
  loop
    valeur := pg_temp.jouer('authenticated', bruno, format(deposer, essai.espace, essai.chemin));
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur = 'REFUS 42501', coalesce(valeur, 'null'));
  end loop;

  -- E. Les tentatives de B, puis de l'administrateur, contre A ----------------

  select string_agg(o::text, ' ' order by o.name) into avant
  from storage.objects o where o.bucket_id = 'documents' and o.name like lea || '/%';

  -- Supabase interdit d'effacer un fichier par du SQL. On lève cette sécurité, le
  -- temps du script, pour vérifier que nos règles suffisent sans elle.
  perform set_config('storage.allow_delete_query', 'true', true);

  for essai in
    select j.nom_joueur, j.joueur, e.nom, e.commande
    from (values ('B', bruno), (nom_chef, chef)) as j (nom_joueur, joueur),
         (values
      ('ne renomme pas le fichier de A',
       format('update storage.objects set name = name || ''x'' where name = %L returning id', fichier_a)),
      ('ne prend pas le fichier de A dans son dossier',
       format('update storage.objects set name = auth.uid() || ''/%s.pdf'' where name = %L returning id',
              gen_random_uuid(), fichier_a)),
      ('ne remplace pas le fichier de A',
       format('update storage.objects set version = ''pris'' where name = %L returning id', fichier_a)),
      ('ne supprime pas le fichier de A',
       format('delete from storage.objects where name = %L returning id', fichier_a)),
      ('ne rend pas l''espace de stockage public',
       'update storage.buckets set public = true where id = ''documents'' returning id')
    ) as e (nom, commande)
  loop
    -- Aucune ligne touchée : la règle cache la ligne au lieu de donner une erreur.
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  for essai in
    select j.nom_joueur, j.joueur, e.nom, e.commande
    from (values ('B', bruno), (nom_chef, chef)) as j (nom_joueur, joueur),
         (values
      ('ne détache pas le document de A de son fichier',
       format('update public.documents set format = ''texte'', fichier = null where id = %L returning id',
              document_a))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('anon', null, format(deposer, 'documents', fichier_a || 'x'));
  insert into resultats (test, reussi, detail)
  values ('Refusé à un visiteur : il dépose un fichier', valeur = 'REFUS 42501', coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('anon', null, 'select count(*) from storage.objects');
  insert into resultats (test, reussi, detail)
  values ('Un visiteur ne voit aucun fichier', valeur in ('0', 'REFUS 42501'), 'Fichiers vus : ' || valeur);

  select string_agg(o::text, ' ' order by o.name) into apres
  from storage.objects o where o.bucket_id = 'documents' and o.name like lea || '/%';
  insert into resultats (test, reussi)
  select 'Après tout cela, rien n''a changé chez A',
         apres = avant and fichier = fichier_a and format = 'pdf'
  from public.documents where id = document_a;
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
