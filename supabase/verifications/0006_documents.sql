-- Vérification de sécurité des documents partagés (stories 2.1 à 2.3).
-- À lancer dans le SQL Editor de Supabase, après la migration 0006.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur qui a lui-même
-- un document, et un administrateur. Il joue les ajouts, les lectures, les
-- filtres et les tentatives de B contre A, affiche « OK » ou « ÉCHEC » pour
-- chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne touche pas aux documents existants.
-- Il marche avant et après la migration 0008, qui permet à l'auteur seul de modifier
-- et de supprimer. Résultat attendu : « OK » sur les 50 lignes.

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
  ajouter constant text :=
    'insert into public.documents (titre, texte, categorie_id, mots_cles) '
    'values (%L, %s, %L, %L) returning id';
  essai record;
  valeur text;
  reponse jsonb;
  facturation uuid;
  procedures uuid;
  dossiers_clients uuid;
  document_a uuid;
  document_b uuid;
  avant text;
  apres text;
  nombre int;
  partages int;
begin
  if to_regclass('public.documents') is null
     or to_regprocedure('public.lire_document(uuid)') is null then
    insert into resultats (test, reussi, detail)
    values ('Les tables et les fonctions existent', false,
            'Lancez d''abord supabase/migrations/0006_documents.sql');
    return;
  end if;

  -- A. Les droits -------------------------------------------------------------

  for essai in
    select t.nom_table, r.nom_role,
           case when r.nom_role = 'authenticated' then 'SELECT' else '' end as attendu
    from (values ('categories'), ('documents')) as t (nom_table),
         (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.' || essai.nom_table, d.droit)
      -- Supprimer vient des migrations 0008 (documents) et 0011 (catégories), qui ont
      -- leur script.
      and not (essai.nom_role = 'authenticated' and d.droit = 'DELETE'
               and (essai.nom_table = 'documents' or avec_0011));
    insert into resultats (test, reussi, detail)
    values ('Droits sur ' || essai.nom_table || ' : ' || essai.nom_role,
            valeur = essai.attendu,
            'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));
  end loop;

  -- Les droits donnés colonne par colonne n'apparaissent pas ci-dessus.
  select string_agg(r.nom_role || ' ' || d.droit || ' ' || c.table_name || '.' || c.column_name,
                    ', ' order by c.column_name)
  into valeur
  from information_schema.columns c,
       (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
       (values ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit)
  where c.table_schema = 'public' and c.table_name in ('categories', 'documents')
    -- Ces colonnes viennent des migrations 0007, 0009 et 0010, qui ont leur script.
    and c.column_name not in ('format', 'fichier', 'nom_fichier', 'visibilite')
    -- Modifier ses documents vient de la migration 0008.
    and not (r.nom_role = 'authenticated' and c.table_name = 'documents' and d.droit = 'UPDATE')
    -- Le nom des catégories vient de la migration 0011.
    and not (r.nom_role = 'authenticated' and c.table_name = 'categories'
             and c.column_name = 'nom' and avec_0011)
    and has_column_privilege(r.nom_role, 'public.' || c.table_name, c.column_name, d.droit);
  insert into resultats (test, reussi, detail)
  values ('On écrit seulement le titre, le texte, la catégorie et les mots-clés',
          valeur = 'authenticated INSERT documents.categorie_id, '
                   'authenticated INSERT documents.mots_cles, '
                   'authenticated INSERT documents.texte, '
                   'authenticated INSERT documents.titre',
          coalesce(valeur, 'aucun droit'));

  insert into resultats (test, reussi)
  select 'La RLS est active sur les deux tables', bool_and(relrowsecurity)
  from pg_class
  where oid in ('public.categories'::regclass, 'public.documents'::regclass);

  select string_agg(p.oid::regprocedure::text, ', ') into valeur
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('mots_cles_valides', 'lister_documents', 'lire_document')
    and (p.prosecdef
      or has_function_privilege('anon', p.oid, 'EXECUTE')
      or has_function_privilege('service_role', p.oid, 'EXECUTE')
      or not has_function_privilege('authenticated', p.oid, 'EXECUTE'));
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté appelle les fonctions, avec ses propres droits',
          valeur is null, coalesce('À corriger : ' || valeur, ''));

  -- B. Les comptes et les ajouts ----------------------------------------------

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
  select count(*) into partages from public.documents;

  valeur := pg_temp.jouer('authenticated', lea,
    format(ajouter, 'Document de A', quote_literal('Texte de A'), facturation, '{relance,TVA}'));
  insert into resultats (test, reussi, detail)
  values ('A ajoute un document partagé', valeur not like 'REFUS%', valeur);
  if valeur like 'REFUS%' then return; end if;
  document_a := valeur::uuid;

  document_b := pg_temp.jouer('authenticated', bruno,
    format(ajouter, 'Document de B', quote_literal('Texte de B'), procedures, '{}'))::uuid;

  insert into resultats (test, reussi)
  select 'La base écrit elle-même l''auteur, la date et la visibilité',
         auteur_id = lea and ajoute_le = now() and visibilite = 'partage'
  from public.documents where id = document_a;

  -- C. Les ajouts refusés -----------------------------------------------------

  for essai in
    select * from (values
      ('Un texte vide est refusé', format(ajouter, 'T', quote_literal(E' \n '), facturation, '{}')),
      ('Un titre vide est refusé', format(ajouter, ' ', quote_literal('t'), facturation, '{}')),
      ('Un texte de 500 001 caractères est refusé',
       format(ajouter, 'T', 'repeat(''a'', 500001)', facturation, '{}')),
      ('Un document sans catégorie est refusé',
       'insert into public.documents (titre, texte) values (''T'', ''t'') returning id'),
      ('« Dossiers clients » est refusée à un document partagé',
       format(ajouter, 'T', quote_literal('t'), dossiers_clients, '{}')),
      ('Un sixième mot-clé est refusé',
       format(ajouter, 'T', quote_literal('t'), facturation, '{a,b,c,d,e,f}')),
      ('Un mot-clé de 31 caractères est refusé',
       format(ajouter, 'T', quote_literal('t'), facturation, array[repeat('a', 31)])),
      ('Des mots-clés mal rangés sont refusés',
       format(ajouter, 'T', quote_literal('t'), facturation, '{{a,b},{c,d}}'))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', bruno, essai.commande);
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur like 'REFUS 23%', coalesce(valeur, ''));
  end loop;

  valeur := pg_temp.jouer('authenticated', bruno,
    format(ajouter, 'Limites', 'repeat(''é'', 500000)', facturation,
           array['a', 'b', 'c', 'd', repeat('é', 30)]));
  insert into resultats (test, reussi, detail)
  values ('500 000 caractères et 5 mots-clés sont acceptés', valeur not like 'REFUS%', valeur);

  -- Même la base, sans RLS, refuse la catégorie réservée à un document partagé.
  begin
    insert into public.documents (auteur_id, titre, texte, categorie_id)
    values (lea, 'T', 't', dossiers_clients);
    valeur := 'accepté';
  exception when others then valeur := 'REFUS ' || sqlstate;
  end;
  insert into resultats (test, reussi, detail)
  values ('« Dossiers clients » est refusée même sans passer par la RLS',
          valeur = 'REFUS 23503', valeur);

  -- D. La lecture et les filtres ----------------------------------------------

  reponse := pg_temp.jouer('authenticated', bruno,
    format('select public.lire_document(%L)', document_a))::jsonb;
  insert into resultats (test, reussi, detail)
  values ('B lit le document partagé de A, avec son auteur',
          reponse ->> 'texte' = 'Texte de A' and reponse ->> 'auteur' = 'Compte Fictif A'
          and reponse #>> '{categorie,nom}' = 'Facturation',
          coalesce(reponse::text, 'null'));

  valeur := pg_temp.jouer('authenticated', bruno,
    format('select public.lire_document(%L)', gen_random_uuid()));
  insert into resultats (test, reussi, detail)
  values ('Un document absent ne donne rien', valeur is null, coalesce(valeur, 'null'));

  reponse := pg_temp.jouer('authenticated', bruno, 'select public.lister_documents()')::jsonb;
  insert into resultats (test, reussi, detail)
  values ('La liste compte tous les documents partagés, sans leur texte',
          (reponse ->> 'total_partages')::int = partages + 3
          and reponse ->> 'total' = reponse ->> 'total_partages'
          and not (reponse #> '{documents,0}' ? 'texte'),
          'Total : ' || (reponse ->> 'total_partages'));

  reponse := pg_temp.jouer('authenticated', bruno,
    format('select public.lister_documents(%L, false, 1000)', procedures))::jsonb;
  select count(*) filter (where d #>> '{categorie,nom}' <> 'Procédures') into nombre
  from jsonb_array_elements(reponse -> 'documents') as e (d);
  insert into resultats (test, reussi, detail)
  values ('Le filtre par catégorie ne montre que cette catégorie',
          nombre = 0 and reponse::text like '%' || document_b || '%'
          and reponse::text not like '%' || document_a || '%',
          'Autres catégories : ' || nombre);

  reponse := pg_temp.jouer('authenticated', lea,
    'select public.lister_documents(null, true, 1000)')::jsonb;
  insert into resultats (test, reussi, detail)
  values ('« Mes documents seulement » ne montre à A que le sien',
          (reponse ->> 'total')::int = 1
          and reponse #>> '{documents,0,id}' = document_a::text,
          'Total : ' || (reponse ->> 'total'));

  reponse := pg_temp.jouer('authenticated', bruno,
    'select public.lister_documents(null, true, 1)')::jsonb;
  insert into resultats (test, reussi, detail)
  values ('La liste se limite au nombre demandé et donne le total',
          jsonb_array_length(reponse -> 'documents') = 1 and (reponse ->> 'total')::int = 2,
          'Total : ' || (reponse ->> 'total'));

  -- E. Les tentatives de B, puis de l'administrateur, contre A ----------------

  select d::text into avant from public.documents d where id = document_a;

  for essai in
    select j.nom_joueur, j.joueur, e.nom, e.commande
    from (values ('B', bruno), (nom_chef, chef)) as j (nom_joueur, joueur),
         (values
      ('ne change pas le document de A',
       format('update public.documents set titre = ''pris'' where id = %L returning id', document_a)),
      ('ne devient pas l''auteur du document de A',
       format('update public.documents set auteur_id = auth.uid() where id = %L returning id', document_a)),
      ('ne supprime pas le document de A',
       format('delete from public.documents where id = %L returning id', document_a)),
      ('n''ajoute pas un document au nom de A',
       format('insert into public.documents (auteur_id, titre, texte, categorie_id) '
              'values (%L, ''T'', ''t'', %L) returning id', lea, facturation)),
      ('ne choisit pas la date d''un document',
       format('insert into public.documents (ajoute_le, titre, texte, categorie_id) '
              'values (''2000-01-01'', ''T'', ''t'', %L) returning id', facturation)),
      ('ne crée pas de document personnel sans ses protections',
       format('insert into public.documents (visibilite, titre, texte, categorie_id) '
              'values (''personnel'', ''T'', ''t'', %L) returning id', dossiers_clients)),
      ('ne crée pas de catégorie',
       'insert into public.categories (nom) values (''Pirate'') returning id'),
      ('ne libère pas « Dossiers clients »',
       'update public.categories set reservee = false where reservee returning id')
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.commande);
    insert into resultats (test, reussi, detail)
    -- Depuis la migration 0008, la règle cache la ligne au lieu de donner une erreur.
    values (essai.nom_joueur || ' ' || essai.nom,
            valeur is null or valeur = 'REFUS 42501', coalesce(valeur, 'aucune ligne'));
  end loop;

  for essai in
    select * from (values
      ('lit les documents', 'select count(*) from public.documents'),
      ('lit les catégories', 'select count(*) from public.categories'),
      ('demande la liste', 'select public.lister_documents()'),
      ('demande un document', format('select public.lire_document(%L)', document_a)),
      ('ajoute un document', format(ajouter, 'T', quote_literal('t'), facturation, '{}'))
    ) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('anon', null, essai.commande);
    insert into resultats (test, reussi, detail)
    values ('Refusé à un visiteur : il ' || essai.nom, valeur = 'REFUS 42501', coalesce(valeur, 'null'));
  end loop;

  select d::text into apres from public.documents d where id = document_a;
  select count(*) into nombre from public.documents where auteur_id = lea;
  insert into resultats (test, reussi)
  values ('Après tout cela, rien n''a changé chez A', apres = avant and nombre = 1);

  begin
    delete from auth.users where id = lea;
    valeur := 'compte supprimé';
  exception when others then valeur := 'REFUS ' || sqlstate;
  end;
  insert into resultats (test, reussi, detail)
  values ('Supprimer le compte de A ne fait pas disparaître ses documents partagés',
          valeur = 'REFUS 23503', valeur);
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
