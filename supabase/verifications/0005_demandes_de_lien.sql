-- Vérification des demandes de lien « Mot de passe oublié » (story 1.8).
-- À lancer dans le SQL Editor de Supabase, après la migration 0005.
--
-- Le script joue des demandes avec des empreintes inventées, affiche « OK » ou
-- « ÉCHEC » pour chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il n'envoie aucun e-mail et ne contient aucune adresse.
-- Résultat attendu : « OK » sur les 21 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

do $verification$
declare
  une_adresse constant text := encode(sha256(gen_random_uuid()::text::bytea), 'hex');
  une_autre constant text := encode(sha256(gen_random_uuid()::text::bytea), 'hex');
  essai record;
  valeur text;
  reponse jsonb;
  nombre int;
begin
  if to_regprocedure('public.compter_demande_lien(text)') is null then
    insert into resultats (test, reussi, detail)
    values ('La fonction des demandes existe', false,
            'Lancez d''abord supabase/migrations/0005_demandes_de_lien.sql');
    return;
  end if;

  -- A. Les droits -------------------------------------------------------------

  insert into resultats (test, reussi)
  select 'La RLS est active sur la table des demandes', relrowsecurity
  from pg_class where oid = 'public.demandes_lien'::regclass;

  for essai in
    select * from (values
      ('anon', true), ('authenticated', false), ('service_role', false)
    ) as t (nom_role, peut_appeler)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.demandes_lien', d.droit)
       or (d.droit in ('SELECT', 'INSERT', 'UPDATE', 'REFERENCES')
           and has_any_column_privilege(essai.nom_role, 'public.demandes_lien', d.droit));
    insert into resultats (test, reussi, detail)
    values ('Aucun droit sur la table : ' || essai.nom_role, valeur = '',
            'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));

    insert into resultats (test, reussi)
    values ('Appel de la fonction ' ||
              case when essai.peut_appeler then 'permis : ' else 'interdit : ' end ||
              essai.nom_role,
            has_function_privilege(essai.nom_role,
              'public.compter_demande_lien(text)', 'EXECUTE') = essai.peut_appeler);
  end loop;

  -- B. Trois demandes par heure -----------------------------------------------

  begin
    execute 'set local role anon';
    for i in 1..3 loop
      reponse := public.compter_demande_lien(une_adresse);
      execute 'reset role';
      insert into resultats (test, reussi, detail)
      values ('Demande n° ' || i || ' acceptée',
              reponse = '{"autorisee": true}'::jsonb, reponse::text);
      execute 'set local role anon';
    end loop;

    reponse := public.compter_demande_lien(une_adresse);
    execute 'reset role';
    insert into resultats (test, reussi, detail)
    values ('Demande n° 4 refusée, avec l''attente restante',
            (reponse ->> 'autorisee')::boolean = false
              and (reponse ->> 'secondes')::int between 3500 and 3600,
            reponse::text);

    execute 'set local role anon';
    reponse := public.compter_demande_lien(une_autre);
    execute 'reset role';
    insert into resultats (test, reussi, detail)
    values ('Une autre adresse n''est pas bloquée',
            reponse = '{"autorisee": true}'::jsonb, reponse::text);

    select count(*) into nombre from public.demandes_lien where empreinte = une_adresse;
    insert into resultats (test, reussi, detail)
    values ('La demande refusée n''est pas comptée', nombre = 3, nombre || ' demandes');

    -- Demandes faites il y a 50, 20 et 5 minutes : la plus ancienne compte.
    update public.demandes_lien d
    set demandee_le = now() - v.age
    from (select ctid as ligne,
                 (array[interval '50 minutes', interval '20 minutes', interval '5 minutes'])
                   [row_number() over ()] as age
          from public.demandes_lien where empreinte = une_adresse) v
    where d.ctid = v.ligne;
    execute 'set local role anon';
    reponse := public.compter_demande_lien(une_adresse);
    execute 'reset role';
    insert into resultats (test, reussi, detail)
    values ('L''attente part de la plus ancienne demande : encore 10 minutes',
            (reponse ->> 'autorisee')::boolean = false
              and (reponse ->> 'secondes')::int between 590 and 600,
            reponse::text);

    update public.demandes_lien set demandee_le = now() - interval '61 minutes'
    where empreinte = une_adresse;
    execute 'set local role anon';
    reponse := public.compter_demande_lien(une_adresse);
    execute 'reset role';
    insert into resultats (test, reussi, detail)
    values ('Une heure plus tard, une demande est de nouveau acceptée',
            reponse = '{"autorisee": true}'::jsonb, reponse::text);

    select count(*) into nombre from public.demandes_lien where empreinte = une_adresse;
    insert into resultats (test, reussi, detail)
    values ('Les demandes de plus d''une heure sont effacées', nombre = 1,
            nombre || ' demande');
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Les demandes sont comptées', false, sqlerrm);
  end;

  -- C. Les essais interdits ---------------------------------------------------

  for essai in
    select * from (values
      ('Une adresse en clair est refusée', 'anon', '22023',
       'select public.compter_demande_lien(''quelqu-un@example.invalid'')'),
      ('Une empreinte absente est refusée', 'anon', '22023',
       'select public.compter_demande_lien(null)'),
      ('Un visiteur ne lit pas les demandes', 'anon', '42501',
       'select * from public.demandes_lien'),
      ('Un visiteur n''efface pas les demandes', 'anon', '42501',
       'delete from public.demandes_lien where true'),
      ('Un utilisateur connecté ne lit pas les demandes', 'authenticated', '42501',
       'select * from public.demandes_lien')
    ) as t (test, nom_role, code_attendu, commande)
  loop
    begin
      execute format('set local role %I', essai.nom_role);
      execute essai.commande;
      execute 'reset role';
      insert into resultats (test, reussi, detail)
      values (essai.test, false, 'La base a accepté la commande');
    exception when others then
      insert into resultats (test, reussi, detail)
      values (essai.test, sqlstate = essai.code_attendu, sqlerrm);
    end;
  end loop;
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
