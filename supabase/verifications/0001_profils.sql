-- Vérification de sécurité des profils (story 1.1).
-- À lancer dans le SQL Editor de Supabase, après la migration 0001.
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
  compte_a constant uuid := gen_random_uuid();
  compte_b constant uuid := gen_random_uuid();
  jeton_a constant text :=
    json_build_object('sub', compte_a, 'role', 'authenticated')::text;
  essai record;
  valeur text;
  nombre int;
begin
  if to_regclass('public.profils') is null then
    insert into resultats (test, reussi, detail)
    values ('La table des profils existe', false,
            'Lancez d''abord supabase/migrations/0001_profils.sql');
    return;
  end if;

  -- A. Les droits -------------------------------------------------------------

  insert into resultats (test, reussi)
  select 'La RLS est active sur les profils', relrowsecurity
  from pg_class where oid = 'public.profils'::regclass;

  for essai in
    select * from (values
      ('Visiteur (anon) : aucun droit', 'anon', ''),
      ('Utilisateur connecté (authenticated) : lecture seule', 'authenticated', 'SELECT'),
      ('Clé secrète (service_role) : aucun droit', 'service_role', '')
    ) as t (test, nom_role, attendu)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.profils', d.droit)
       or (d.droit in ('SELECT', 'INSERT', 'UPDATE', 'REFERENCES')
           and has_any_column_privilege(essai.nom_role, 'public.profils', d.droit));
    insert into resultats (test, reussi, detail)
    values (essai.test, valeur = essai.attendu,
            'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));
  end loop;

  insert into resultats (test, reussi)
  select 'Personne ne peut appeler la fonction de création du profil',
         not (has_function_privilege('anon', 'public.creer_profil()', 'EXECUTE')
           or has_function_privilege('authenticated', 'public.creer_profil()', 'EXECUTE')
           or has_function_privilege('service_role', 'public.creer_profil()', 'EXECUTE'));

  select string_agg(attname, ', ' order by attnum) into valeur
  from pg_attribute
  where attrelid = 'public.profils'::regclass and attnum > 0 and not attisdropped;
  insert into resultats (test, reussi, detail)
  values ('Les profils ne contiennent ni e-mail, ni date, ni mot de passe',
          valeur = 'id, nom, role', 'Colonnes : ' || valeur);

  -- B. La création du profil --------------------------------------------------

  begin
    -- Le compte A réclame le rôle administrateur.
    insert into auth.users (id, aud, role, email, raw_user_meta_data)
    values
      (compte_a, 'authenticated', 'authenticated',
       'verification-a-' || compte_a || '@example.invalid',
       '{"nom": "  Karim   Benali ", "role": "administrateur"}'),
      (compte_b, 'authenticated', 'authenticated',
       'verification-b-' || compte_b || '@example.invalid',
       '{}');

    select role into valeur from public.profils where id = compte_a;
    insert into resultats (test, reussi, detail)
    values ('Un compte qui réclame le rôle administrateur reste collaborateur',
            valeur is not distinct from 'collaborateur',
            'Rôle : ' || coalesce(valeur, 'aucun profil'));

    select nom into valeur from public.profils where id = compte_a;
    insert into resultats (test, reussi, detail)
    values ('Le nom saisi est enregistré dans le profil',
            valeur is not distinct from 'Karim Benali',
            'Nom : ' || coalesce(valeur, 'aucun profil'));

    select nom into valeur from public.profils where id = compte_b;
    insert into resultats (test, reussi, detail)
    values ('Un compte sans nom a quand même un profil', valeur is not null,
            'Nom : ' || coalesce(valeur, 'aucun profil'));
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Création des deux comptes fictifs', false, sqlerrm);
    return;
  end;

  -- C. Les accès, à la place d'un utilisateur ---------------------------------

  begin
    perform set_config('request.jwt.claims', jeton_a, true);
    execute 'set local role authenticated';
    select count(*) into nombre from public.profils
    where id in (compte_a, compte_b);
    execute 'reset role';
    insert into resultats (test, reussi, detail)
    values ('Un collaborateur connecté lit les noms et les rôles',
            nombre = 2, 'Profils lus : ' || nombre || ' sur 2');
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Un collaborateur connecté lit les noms et les rôles', false, sqlerrm);
  end;

  -- Chaque commande ci-dessous doit être refusée faute de droits.
  -- Tout autre résultat, même une autre erreur, est un échec.
  for essai in
    select * from (values
      ('Un visiteur sans session ne lit pas les profils', 'anon',
       'select 1 from public.profils'),
      ('Un collaborateur ne change pas son rôle', 'authenticated',
       format('update public.profils set role = %L where id = %L',
              'administrateur', compte_a)),
      ('Un collaborateur ne modifie pas un autre profil', 'authenticated',
       format('update public.profils set nom = %L where id = %L',
              'Pirate', compte_b)),
      ('Un collaborateur n''ajoute pas de profil', 'authenticated',
       format('insert into public.profils (id, nom, role) values (%L, %L, %L)',
              gen_random_uuid(), 'Pirate', 'administrateur')),
      ('Un collaborateur ne supprime pas de profil', 'authenticated',
       format('delete from public.profils where id = %L', compte_b)),
      ('La clé secrète ne lit pas les profils', 'service_role',
       'select 1 from public.profils')
    ) as t (test, nom_role, commande)
  loop
    begin
      perform set_config('request.jwt.claims',
        case when essai.nom_role = 'authenticated' then jeton_a else '' end, true);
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

  select count(*) into nombre from public.profils
  where (id = compte_a and nom = 'Karim Benali' and role = 'collaborateur')
     or (id = compte_b and nom <> 'Pirate' and role = 'collaborateur');
  insert into resultats (test, reussi, detail)
  values ('Après ces essais, rien n''a changé dans les profils',
          nombre = 2, 'Profils intacts : ' || nombre || ' sur 2');

  -- D. La suppression d'un compte ---------------------------------------------

  begin
    delete from auth.users where id = compte_b;
    select count(*) into nombre from public.profils where id = compte_b;
    insert into resultats (test, reussi)
    values ('Supprimer un compte supprime son profil', nombre = 0);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Supprimer un compte supprime son profil', false, sqlerrm);
  end;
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
