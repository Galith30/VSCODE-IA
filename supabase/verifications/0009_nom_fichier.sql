-- Vérification de sécurité : le nom des fichiers et le format (migration 0009).
-- À lancer dans le SQL Editor de Supabase, après la migration 0009.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a lui-même un
-- document, et un administrateur. Il joue les tentatives de B contre A, puis ce que A
-- peut faire, affiche « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT
-- (rollback, à la fin). Vos documents et vos fichiers ne sont pas touchés.
-- Résultat attendu : « OK » sur les 27 lignes.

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
  depot_a constant text := lea || '/' || gen_random_uuid() || '.md';
  essai record;
  valeur text;
  facturation uuid;
  texte_a uuid;
  pdf_a uuid;
  texte_b uuid;
  avant text;
  apres text;
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'documents' and column_name = 'nom_fichier'
  ) then
    insert into resultats (test, reussi, detail)
    values ('Le nom du fichier existe', false,
            'Lancez d''abord supabase/migrations/0009_nom_fichier.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  select string_agg(r.nom_role || ' ' || d.droit, ', ' order by r.nom_role, d.droit)
  into valeur
  from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit)
  where has_column_privilege(r.nom_role, 'public.documents', 'nom_fichier', d.droit);
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté peut écrire un nom de fichier',
          valeur = 'authenticated INSERT, authenticated UPDATE', coalesce(valeur, 'aucun droit'));

  select string_agg(c.column_name, ', ' order by c.column_name)
  into valeur
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = 'documents'
    and has_column_privilege('authenticated', 'public.documents', c.column_name, 'UPDATE');
  insert into resultats (test, reussi, detail)
  values ('Ni l''auteur, ni la date, ni la visibilité, ni la version ne se modifient',
          valeur = 'categorie_id, fichier, format, mots_cles, nom_fichier, texte, titre',
          coalesce(valeur, 'aucun droit'));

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
  values ('Le nombre et les rôles des règles d''accès n''ont pas changé : quatre et quatre',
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

  insert into storage.objects (bucket_id, name)
  values ('documents', fichier_a), ('documents', nouveau_a), ('documents', depot_a);
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Texte de A', 'Contenu de A', facturation) returning id into texte_a;
  -- Comme un fichier ajouté avant cette migration : sans nom.
  insert into public.documents (auteur_id, titre, texte, categorie_id, format, fichier)
  values (lea, 'PDF de A', 'Contenu du PDF', facturation, 'pdf', fichier_a) returning id into pdf_a;
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (bruno, 'Texte de B', 'Contenu de B', facturation) returning id into texte_b;

  -- C. Les tentatives de B, puis de l'administrateur, contre A ----------------

  select string_agg(d::text, ' ' order by d.id) into avant
  from public.documents d where d.auteur_id = lea;

  for essai in
    select j.nom_joueur, j.joueur, e.nom, e.commande
    from (values ('B', bruno), (nom_chef, chef)) as j (nom_joueur, joueur),
         (values
      ('ne change pas le nom du fichier de A',
       format('update public.documents set nom_fichier = ''pris.pdf'' where id = %L returning id', pdf_a)),
      ('ne change pas tous les noms d''un coup',
       'with m as (update public.documents set nom_fichier = null where auteur_id <> auth.uid() returning 1) '
       'select nullif(count(*), 0) from m')
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('authenticated', bruno,
    format('insert into public.documents (titre, texte, categorie_id, format, fichier, nom_fichier) '
           'values (''x'', ''x'', %L, ''md'', %L, ''x.md'') returning id', facturation, depot_a));
  insert into resultats (test, reussi, detail)
  values ('B n''ajoute pas un document avec le fichier de A',
          coalesce(valeur = 'REFUS 23514', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('anon', null,
    format('update public.documents set nom_fichier = ''pris.pdf'' where id = %L returning id', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('Un visiteur ne change pas un nom', coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('anon', null, format('select nom_fichier from public.documents where id = %L', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('Un visiteur ne lit pas un nom', coalesce(valeur = 'REFUS 42501', false), coalesce(valeur, 'null'));

  select string_agg(d::text, ' ' order by d.id) into apres
  from public.documents d where d.auteur_id = lea;
  insert into resultats (test, reussi)
  values ('Après tout cela, rien n''a changé chez A', coalesce(apres = avant, false));

  -- D. Ce que A peut faire chez lui -------------------------------------------

  for essai in
    select * from (values
      ('un autre type : « facture.exe »', pdf_a, 'facture.exe', 'REFUS 23514'),
      ('un type caché : « facture.pdf.exe »', pdf_a, 'facture.pdf.exe', 'REFUS 23514'),
      ('le type d''un autre format : « facture.txt »', pdf_a, 'facture.txt', 'REFUS 23514'),
      ('un dossier : « ../facture.pdf »', pdf_a, '../facture.pdf', 'REFUS 23514'),
      ('un dossier Windows : « ..\facture.pdf »', pdf_a, '..\facture.pdf', 'REFUS 23514'),
      ('un retour à la ligne', pdf_a, E'fac\nture.pdf', 'REFUS 23514'),
      ('un nom de 256 caractères', pdf_a, repeat('x', 252) || '.pdf', 'REFUS 23514'),
      ('un nom de fichier pour un texte collé', texte_a, 'texte.txt', 'REFUS 23514')
    ) as e (nom, document, nouveau, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', lea,
      format('update public.documents set nom_fichier = %L where id = %L returning id', essai.nouveau, essai.document));
    insert into resultats (test, reussi, detail)
    values ('Refusé même à A : ' || essai.nom,
            coalesce(valeur = essai.attendu, false), coalesce(valeur, 'aucune ligne'));
  end loop;

  valeur := pg_temp.jouer('authenticated', lea,
    format('update public.documents set titre = ''Congés'', texte = ''Autre'', format = ''txt'', fichier = %L, '
           'nom_fichier = ''Congés et absences.TXT'' where id = %L returning version', nouveau_a, pdf_a));
  insert into resultats (test, reussi, detail)
  values ('A remplace son fichier et garde le nom du nouveau',
          coalesce(valeur = '2', false), 'Version : ' || coalesce(valeur, 'aucune ligne'));

  valeur := pg_temp.jouer('authenticated', lea,
    format('insert into public.documents (titre, texte, categorie_id, format, fichier, nom_fichier) '
           'values (''Accueil'', ''x'', %L, ''md'', %L, ''Accueil.markdown'') returning nom_fichier',
           facturation, depot_a));
  insert into resultats (test, reussi, detail)
  values ('A ajoute un fichier « .markdown » avec son nom',
          coalesce(valeur = 'Accueil.markdown', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select public.lire_document(%L) ->> ''nom_fichier''', pdf_a));
  insert into resultats (test, reussi, detail)
  values ('B lit le nom du fichier d''un document partagé',
          coalesce(valeur = 'Congés et absences.TXT', false), coalesce(valeur, 'null'));

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select count(*) from storage.objects where name = %L', nouveau_a));
  insert into resultats (test, reussi, detail)
  values ('B peut télécharger ce fichier', valeur = '1', 'Fichiers vus : ' || valeur);

  valeur := pg_temp.jouer('authenticated', bruno,
    'select string_agg(d ->> ''format'', '','' order by d ->> ''titre'') '
    'from jsonb_array_elements(public.lister_documents(null, false, 1000) -> ''documents'') as e (d) '
    'where d ->> ''auteur'' like ''Compte Fictif %''');
  insert into resultats (test, reussi, detail)
  values ('La liste donne le format de chaque document',
          coalesce(valeur = 'md,txt,texte,texte', false), coalesce(valeur, 'null'));

  insert into resultats (test, reussi)
  select 'Chez B, rien n''a changé', count(*) = 1
  from public.documents
  where auteur_id = bruno and id = texte_b and texte = 'Contenu de B' and nom_fichier is null;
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
