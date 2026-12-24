-- Vérification de sécurité de la liste des utilisateurs (story 1.4).
-- À lancer dans le SQL Editor de Supabase, après la migration 0002.
--
-- Le script crée deux comptes fictifs, joue les accès interdits, affiche
-- « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne contient aucun mot de passe.
-- Résultat attendu : « OK » sur toutes les lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

do $verification$
declare
  chef constant uuid := gen_random_uuid();
  membre constant uuid := gen_random_uuid();
  jeton_chef constant text :=
    json_build_object('sub', chef, 'role', 'authenticated')::text;
  jeton_membre constant text :=
    json_build_object('sub', membre, 'role', 'authenticated')::text;
  essai record;
  valeur text;
  liste jsonb;
  nombre int;
begin
  if to_regprocedure('public.lister_utilisateurs()') is null then
    insert into resultats (test, reussi, detail)
    values ('La fonction de la liste existe', false,
            'Lancez d''abord supabase/migrations/0002_liste_utilisateurs.sql');
    return;
  end if;

  -- A. Les droits -------------------------------------------------------------

  insert into resultats (test, reussi)
  values
    ('Un visiteur (anon) ne peut pas appeler la liste',
     not has_function_privilege('anon', 'public.lister_utilisateurs()', 'EXECUTE')),
    ('La clé secrète (service_role) ne peut pas appeler la liste',
     not has_function_privilege('service_role', 'public.lister_utilisateurs()', 'EXECUTE')),
    ('Un utilisateur connecté peut la demander (la fonction vérifie son rôle)',
     has_function_privilege('authenticated', 'public.lister_utilisateurs()', 'EXECUTE'));

  for essai in
    select * from (values
      ('anon', ''), ('authenticated', 'SELECT'), ('service_role', '')
    ) as t (nom_role, attendu)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.profils', d.droit)
       or (d.droit in ('SELECT', 'INSERT', 'UPDATE', 'REFERENCES')
           and has_any_column_privilege(essai.nom_role, 'public.profils', d.droit));
    insert into resultats (test, reussi, detail)
    values ('Les droits des profils n''ont pas changé : ' || essai.nom_role,
            valeur = essai.attendu,
            'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));
  end loop;

  -- B. Les comptes fictifs ----------------------------------------------------

  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at)
    values
      (chef, 'authenticated', 'authenticated',
       'verification-a-' || chef || '@example.invalid',
       '{"nom": "Compte Fictif A"}', now()),
      (membre, 'authenticated', 'authenticated',
       'verification-b-' || membre || '@example.invalid',
       '{"nom": "Compte Fictif B"}', now());
    update public.profils set role = 'administrateur' where id = chef;
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Création des deux comptes fictifs', false, sqlerrm);
    return;
  end;

  -- C. L'administrateur -------------------------------------------------------

  begin
    perform set_config('request.jwt.claims', jeton_chef, true);
    execute 'set local role authenticated';
    liste := public.lister_utilisateurs();
    execute 'reset role';

    select count(*) into nombre from public.profils;
    insert into resultats (test, reussi, detail)
    values ('L''administrateur reçoit tous les comptes',
            jsonb_array_length(liste) = nombre,
            jsonb_array_length(liste) || ' comptes reçus sur ' || nombre);

    insert into resultats (test, reussi)
    select 'Chaque compte a son e-mail, son rôle et sa date d''inscription',
           count(*) = 1
    from jsonb_array_elements(liste) as l (compte)
    where compte ->> 'id' = membre::text
      and compte ->> 'nom' = 'Compte Fictif B'
      and compte ->> 'email' = 'verification-b-' || membre || '@example.invalid'
      and compte ->> 'role' = 'collaborateur'
      and compte ->> 'inscrit_le' is not null;

    select string_agg(distinct cle, ', ' order by cle) into valeur
    from jsonb_array_elements(liste) as l (compte), jsonb_object_keys(compte) as c (cle);
    insert into resultats (test, reussi, detail)
    values ('La liste ne dit rien des espaces personnels',
            valeur = 'email, id, inscrit_le, nom, role', 'Informations : ' || valeur);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('L''administrateur reçoit la liste', false, sqlerrm);
  end;

  -- D. Les accès interdits ----------------------------------------------------

  for essai in
    select * from (values
      ('Un collaborateur n''obtient pas la liste', 'authenticated', jeton_membre,
       'select public.lister_utilisateurs()'),
      ('Un visiteur n''obtient pas la liste', 'anon', '',
       'select public.lister_utilisateurs()'),
      ('Un collaborateur ne lit pas les e-mails directement', 'authenticated', jeton_membre,
       'select email, created_at from auth.users'),
      ('Un visiteur ne lit pas les e-mails directement', 'anon', '',
       'select email, created_at from auth.users'),
      ('Un collaborateur ne se donne pas le rôle administrateur', 'authenticated', jeton_membre,
       format('update public.profils set role = %L where id = %L', 'administrateur', membre)),
      ('L''administrateur ne change pas un rôle depuis l''application', 'authenticated', jeton_chef,
       format('update public.profils set role = %L where id = %L', 'administrateur', membre))
    ) as t (test, nom_role, jeton, commande)
  loop
    begin
      perform set_config('request.jwt.claims', essai.jeton, true);
      execute format('set local role %I', essai.nom_role);
      execute essai.commande;
      execute 'reset role';
      insert into resultats (test, reussi, detail)
      values (essai.test, false, 'La base a accepté la commande');
    exception
      when insufficient_privilege then
        insert into resultats (test, reussi, detail)
        values (essai.test, true, 'Refusé par la base');
      when others then
        insert into resultats (test, reussi, detail)
        values (essai.test, false, sqlerrm);
    end;
  end loop;

  select role into valeur from public.profils where id = membre;
  insert into resultats (test, reussi, detail)
  values ('Après ces essais, le collaborateur est toujours collaborateur',
          valeur = 'collaborateur', 'Rôle : ' || valeur);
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
