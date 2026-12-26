-- Vérification de sécurité des espaces personnels (stories 1.5, 1.6 et 1.7).
-- À lancer dans le SQL Editor de Supabase, après les migrations 0003 et 0004.
--
-- Le script crée trois comptes fictifs : A, un administrateur sans espace, et B,
-- un collaborateur qui a son propre espace. Il joue les ouvertures, les codes
-- faux, le blocage, l'expiration, les accès interdits et les tentatives de B
-- contre A, affiche « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT
-- (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne contient ni mot de passe, ni vrai code.
-- Pour ne pas attendre 15 minutes, il recule lui-même les heures enregistrées.
-- Résultat attendu : « OK » sur les 62 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

-- Joue une commande à la place d'une session. Disparaît avec le rollback.
create function pg_temp.jouer(compte uuid, seance uuid, commande text)
returns text
language plpgsql
as $$
declare
  reponse text;
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', compte, 'role', 'authenticated', 'session_id', seance)::text, true);
  execute 'set local role authenticated';
  execute commande into reponse;
  execute 'reset role';
  return reponse;
end;
$$;

do $verification$
declare
  lea constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  lea_ordi constant uuid := gen_random_uuid();
  lea_tel constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  bonne constant text := repeat('a', 64);
  fausse constant text := repeat('b', 64);
  code_de_bruno constant text := repeat('c', 64);
  etat constant text := 'select public.etat_espace()';
  ouvrir constant text := format('select public.ouvrir_espace(%L)', bonne);
  rater constant text := format('select public.ouvrir_espace(%L)', fausse);
  essai record;
  valeur text;
  empreinte text;
  espace uuid;
  espace_de_bruno uuid;
  avant text;
  apres text;
  nombre int;
begin
  if to_regclass('public.espaces_personnels') is null
     or to_regprocedure('public.signaler_activite()') is null then
    insert into resultats (test, reussi, detail)
    values ('Les tables et les fonctions existent', false,
            'Lancez d''abord supabase/migrations/0003_espaces_personnels.sql');
    return;
  end if;

  -- A. Les droits -------------------------------------------------------------

  for essai in
    select t.nom_table, r.nom_role
    from (values ('espaces_personnels'), ('ouvertures_espace')) as t (nom_table),
         (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  loop
    select coalesce(string_agg(d.droit, ', ' order by d.droit), '') into valeur
    from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE',
                      'REFERENCES', 'TRIGGER', 'MAINTAIN']) as d (droit)
    where has_table_privilege(essai.nom_role, 'public.' || essai.nom_table, d.droit)
       or (d.droit in ('SELECT', 'INSERT', 'UPDATE', 'REFERENCES')
           and has_any_column_privilege(
             essai.nom_role, 'public.' || essai.nom_table, d.droit));
    insert into resultats (test, reussi, detail)
    values ('Aucun droit sur ' || essai.nom_table || ' : ' || essai.nom_role,
            valeur = '', 'Droits trouvés : ' || coalesce(nullif(valeur, ''), 'aucun'));
  end loop;

  insert into resultats (test, reussi)
  select 'La RLS est active sur les deux tables', bool_and(relrowsecurity)
  from pg_class
  where oid in ('public.espaces_personnels'::regclass, 'public.ouvertures_espace'::regclass);

  select string_agg(p.oid::regprocedure::text, ', ') into valeur
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('session_en_cours', 'espace_est_ouvert', 'etat_espace', 'creer_espace',
                      'ouvrir_espace', 'verrouiller_espace', 'signaler_activite')
    and (has_function_privilege('anon', p.oid, 'EXECUTE')
      or has_function_privilege('service_role', p.oid, 'EXECUTE')
      or has_function_privilege('authenticated', p.oid, 'EXECUTE')
         <> (p.proname <> 'session_en_cours'));
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté peut appeler les fonctions', valeur is null,
          coalesce('À corriger : ' || valeur, ''));

  -- B. La création (1.5) ------------------------------------------------------

  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data)
    values
      (lea, 'authenticated', 'authenticated',
       'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
      (chef, 'authenticated', 'authenticated',
       'verification-b-' || chef || '@example.invalid', '{"nom": "Compte Fictif B"}');
    update public.profils set role = 'administrateur' where id = chef;
    insert into auth.sessions (id, user_id, created_at, updated_at)
    values (lea_ordi, lea, now(), now()), (lea_tel, lea, now(), now()),
           (chef_ordi, chef, now(), now());

    valeur := pg_temp.jouer(lea, lea_ordi, etat);
    insert into resultats (test, reussi, detail)
    values ('Sans espace, l''état est « à créer »', valeur::jsonb ->> 'etat' = 'a_creer', valeur);

    valeur := pg_temp.jouer(lea, lea_ordi, format('select public.creer_espace(%L)', bonne));
    insert into resultats (test, reussi, detail)
    values ('L''espace est créé et ouvert dans cette session',
            valeur::jsonb ->> 'etat' = 'ouvert', valeur);

    select id, empreinte_code into espace, empreinte
    from public.espaces_personnels where proprietaire_id = lea;
    insert into resultats (test, reussi)
    values ('La base garde une empreinte lente, pas la preuve reçue',
            empreinte like '$2_$10$%' and position(bonne in empreinte) = 0);

    -- Une seconde création, avec un autre code puis avec le même.
    valeur := pg_temp.jouer(lea, lea_tel, format('select public.creer_espace(%L)', fausse));
    insert into resultats (test, reussi, detail)
    values ('Créer une seconde fois, avec un autre code : « existe déjà »',
            valeur::jsonb = '{"etat": "existe_deja"}', valeur);

    valeur := pg_temp.jouer(lea, lea_tel, format('select public.creer_espace(%L)', bonne));
    insert into resultats (test, reussi, detail)
    values ('Créer une seconde fois, avec le même code : exactement la même réponse',
            valeur::jsonb = '{"etat": "existe_deja"}', valeur);

    valeur := pg_temp.jouer(lea, lea_tel, etat);
    insert into resultats (test, reussi, detail)
    values ('Créer une seconde fois n''ouvre pas l''espace',
            valeur::jsonb ->> 'etat' = 'verrouille', valeur);

    select count(*) into nombre from public.espaces_personnels
    where proprietaire_id = lea and empreinte_code = empreinte;
    insert into resultats (test, reussi)
    values ('Créer une seconde fois ne change pas le code', nombre = 1);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Création d''un espace', false, sqlerrm);
    return;
  end;

  -- C. L'ouverture et le verrouillage (1.6) -----------------------------------

  begin
    valeur := pg_temp.jouer(lea, lea_tel, etat);
    insert into resultats (test, reussi, detail)
    values ('Le second appareil reste verrouillé', valeur::jsonb ->> 'etat' = 'verrouille', valeur);

    insert into resultats (test, reussi)
    values
      ('« Est-il ouvert ? » : oui dans la session qui l''a ouvert',
       pg_temp.jouer(lea, lea_ordi, format('select public.espace_est_ouvert(%L)', espace)) = 'true'),
      ('« Est-il ouvert ? » : non sur le second appareil',
       pg_temp.jouer(lea, lea_tel, format('select public.espace_est_ouvert(%L)', espace)) = 'false'),
      ('« Est-il ouvert ? » : non pour l''administrateur',
       pg_temp.jouer(chef, chef_ordi, format('select public.espace_est_ouvert(%L)', espace)) = 'false'),
      ('« Est-il ouvert ? » : non pour un autre compte, même avec la bonne session',
       pg_temp.jouer(chef, lea_ordi, format('select public.espace_est_ouvert(%L)', espace)) = 'false');

    valeur := pg_temp.jouer(chef, chef_ordi, ouvrir);
    insert into resultats (test, reussi, detail)
    values ('Le code d''un autre n''ouvre rien et ne révèle rien',
            valeur::jsonb = '{"etat": "a_creer"}', valeur);

    valeur := pg_temp.jouer(lea, lea_ordi, 'select public.verrouiller_espace()');
    insert into resultats (test, reussi, detail)
    values ('« Verrouiller » ferme l''espace', valeur::jsonb ->> 'etat' = 'verrouille', valeur);

    for nombre in 1..4 loop
      valeur := pg_temp.jouer(lea, lea_ordi, rater);
    end loop;
    insert into resultats (test, reussi, detail)
    values ('Après 4 codes faux, il reste 1 essai',
            valeur::jsonb = '{"etat": "code_faux", "essais_restants": 1}', valeur);

    valeur := pg_temp.jouer(lea, lea_ordi, ouvrir);
    insert into resultats (test, reussi, detail)
    values ('Un bon code ouvre l''espace', valeur::jsonb ->> 'etat' = 'ouvert', valeur);
    perform pg_temp.jouer(lea, lea_ordi, 'select public.verrouiller_espace()');

    valeur := pg_temp.jouer(lea, lea_ordi, rater);
    insert into resultats (test, reussi, detail)
    values ('Un bon code remet les essais à zéro',
            valeur::jsonb ->> 'essais_restants' = '4', valeur);

    -- Les 4 essais suivants alternent entre les deux appareils.
    perform pg_temp.jouer(lea, lea_tel, rater);
    perform pg_temp.jouer(lea, lea_ordi, rater);
    perform pg_temp.jouer(lea, lea_tel, rater);
    valeur := pg_temp.jouer(lea, lea_ordi, rater);
    insert into resultats (test, reussi, detail)
    values ('Le 5e code faux bloque pour 15 minutes, tous appareils confondus',
            valeur::jsonb = '{"etat": "bloque", "secondes": 900}', valeur);

    -- L'heure enregistrée, et non la réponse toute faite ci-dessus.
    valeur := pg_temp.jouer(lea, lea_tel, etat);
    insert into resultats (test, reussi, detail)
    values ('Le blocage enregistré dure vraiment 15 minutes',
            valeur::jsonb ->> 'etat' = 'bloque'
              and (valeur::jsonb ->> 'secondes')::int between 890 and 900, valeur);

    valeur := pg_temp.jouer(lea, lea_tel, format('select public.creer_espace(%L)', bonne));
    insert into resultats (test, reussi, detail)
    values ('Pendant le blocage, créer une seconde fois ne débloque et ne dit rien',
            valeur::jsonb = '{"etat": "existe_deja"}'
              and pg_temp.jouer(lea, lea_tel, etat)::jsonb ->> 'etat' = 'bloque', valeur);

    valeur := pg_temp.jouer(lea, lea_tel, ouvrir);
    insert into resultats (test, reussi, detail)
    values ('Pendant le blocage, même le bon code est refusé, sur l''autre appareil aussi',
            valeur::jsonb ->> 'etat' = 'bloque', valeur);

    update public.espaces_personnels
    set bloque_jusqu_a = clock_timestamp() - interval '1 second' where id = espace;
    valeur := pg_temp.jouer(lea, lea_ordi, rater);
    insert into resultats (test, reussi, detail)
    values ('Après le blocage, les essais repartent de 5',
            valeur::jsonb = '{"etat": "code_faux", "essais_restants": 4}', valeur);

    -- Décision du 24 décembre : un espace déjà ouvert le reste.
    perform pg_temp.jouer(lea, lea_ordi, ouvrir);
    for nombre in 1..5 loop
      perform pg_temp.jouer(lea, lea_tel, rater);
    end loop;
    valeur := pg_temp.jouer(lea, lea_ordi, etat);
    insert into resultats (test, reussi, detail)
    values ('5 codes faux sur un appareil laissent ouvert l''espace déjà ouvert sur l''autre',
            valeur::jsonb ->> 'etat' = 'ouvert'
              and pg_temp.jouer(lea, lea_tel, etat)::jsonb ->> 'etat' = 'bloque', valeur);

    perform pg_temp.jouer(lea, lea_ordi, 'select public.verrouiller_espace()');
    valeur := pg_temp.jouer(lea, lea_ordi, ouvrir);
    insert into resultats (test, reussi, detail)
    values ('S''il est verrouillé pendant le blocage, il faut en attendre la fin',
            valeur::jsonb ->> 'etat' = 'bloque', valeur);
    update public.espaces_personnels
    set bloque_jusqu_a = clock_timestamp() - interval '1 second' where id = espace;
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Ouverture et verrouillage', false, sqlerrm);
  end;

  -- D. Les 15 minutes (1.7) ---------------------------------------------------

  begin
    perform pg_temp.jouer(lea, lea_ordi, ouvrir);
    update public.ouvertures_espace
    set derniere_activite = now() - interval '14 minutes' where session_id = lea_ordi;
    valeur := pg_temp.jouer(lea, lea_ordi, etat);
    insert into resultats (test, reussi, detail)
    values ('Après 14 minutes, l''espace est ouvert pour 1 minute au plus',
            valeur::jsonb ->> 'etat' = 'ouvert'
              and (valeur::jsonb ->> 'secondes')::int between 1 and 60, valeur);

    valeur := pg_temp.jouer(lea, lea_ordi, 'select public.signaler_activite()');
    insert into resultats (test, reussi, detail)
    values ('« Rester ouvert » redonne 15 minutes',
            (valeur::jsonb ->> 'secondes')::int between 800 and 900, valeur);

    update public.ouvertures_espace
    set derniere_activite = now() - interval '15 minutes' where session_id = lea_ordi;
    valeur := pg_temp.jouer(lea, lea_ordi, etat);
    insert into resultats (test, reussi, detail)
    values ('Après 15 minutes, l''espace est verrouillé', valeur::jsonb ->> 'etat' = 'verrouille', valeur);

    valeur := pg_temp.jouer(lea, lea_ordi, 'select public.signaler_activite()');
    insert into resultats (test, reussi, detail)
    values ('Une activité ne rouvre pas un espace expiré',
            valeur::jsonb ->> 'etat' = 'verrouille', valeur);

    insert into resultats (test, reussi)
    values ('« Est-il ouvert ? » : non après 15 minutes',
            pg_temp.jouer(lea, lea_ordi, format('select public.espace_est_ouvert(%L)', espace)) = 'false');
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Verrouillage après 15 minutes', false, sqlerrm);
  end;

  -- E. Les accès interdits ----------------------------------------------------

  for essai in
    select * from (values
      ('Le propriétaire ne lit pas l''empreinte de son code', 'authenticated', lea, lea_ordi,
       'select empreinte_code from public.espaces_personnels'),
      ('L''administrateur ne lit pas les espaces', 'authenticated', chef, chef_ordi,
       'select id from public.espaces_personnels'),
      ('L''administrateur ne lit pas les ouvertures', 'authenticated', chef, chef_ordi,
       'select espace_id from public.ouvertures_espace'),
      ('Personne ne change un code', 'authenticated', lea, lea_ordi,
       format('update public.espaces_personnels set empreinte_code = %L', 'x')),
      ('Personne ne remet ses essais à zéro', 'authenticated', lea, lea_ordi,
       'update public.espaces_personnels set essais_rates = 0, bloque_jusqu_a = null'),
      ('Personne ne s''ouvre un espace sans code', 'authenticated', chef, chef_ordi,
       format('insert into public.ouvertures_espace (session_id, espace_id) values (%L, %L)',
              chef_ordi, espace)),
      ('Personne ne supprime un espace', 'authenticated', lea, lea_ordi,
       'delete from public.espaces_personnels'),
      ('Un visiteur ne lit pas les espaces', 'anon', null, null,
       'select id from public.espaces_personnels'),
      ('Un visiteur n''essaie pas de code', 'anon', null, null, ouvrir),
      ('La clé secrète ne lit pas les espaces', 'service_role', null, null,
       'select id from public.espaces_personnels'),
      ('Sans session, aucun code n''est essayé', 'authenticated', lea, null, ouvrir)
    ) as t (test, nom_role, compte, seance, commande)
  loop
    begin
      perform set_config('request.jwt.claims', case when essai.compte is null then '' else
        json_build_object('sub', essai.compte, 'role', 'authenticated',
                          'session_id', essai.seance)::text end, true);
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

  -- F. Un collaborateur B contre l'espace de A ---------------------------------
  -- B a son propre espace, ouvert : c'est le cas le plus proche de la réalité.

  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data)
    values (bruno, 'authenticated', 'authenticated',
            'verification-c-' || bruno || '@example.invalid', '{"nom": "Compte Fictif C"}');
    insert into auth.sessions (id, user_id, created_at, updated_at)
    values (bruno_ordi, bruno, now(), now());
    perform pg_temp.jouer(bruno, bruno_ordi,
                          format('select public.creer_espace(%L)', code_de_bruno));
    select id into espace_de_bruno
    from public.espaces_personnels where proprietaire_id = bruno;

    -- A est ouvert, sans erreur en cours, avec 5 minutes déjà écoulées.
    perform pg_temp.jouer(lea, lea_ordi, ouvrir);
    update public.ouvertures_espace
    set derniere_activite = now() - interval '5 minutes' where session_id = lea_ordi;
    select to_jsonb(e)::text into avant from public.espaces_personnels e where id = espace;

    valeur := pg_temp.jouer(bruno, bruno_ordi,
                            format('select public.espace_est_ouvert(%L)', espace));
    insert into resultats (test, reussi, detail)
    values ('B, son espace ouvert, demande si celui de A est ouvert : non',
            valeur = 'false'
              and pg_temp.jouer(bruno, bruno_ordi,
                    format('select public.espace_est_ouvert(%L)', espace_de_bruno)) = 'true'
              and pg_temp.jouer(lea, lea_ordi,
                    format('select public.espace_est_ouvert(%L)', espace)) = 'true',
            'Réponse à B : ' || valeur);

    valeur := pg_temp.jouer(bruno, bruno_ordi, 'select public.signaler_activite()');
    insert into resultats (test, reussi, detail)
    select 'B signale une activité : les 15 minutes de A ne sont pas prolongées',
           derniere_activite = now() - interval '5 minutes', valeur
    from public.ouvertures_espace where session_id = lea_ordi;

    valeur := pg_temp.jouer(bruno, bruno_ordi, 'select public.verrouiller_espace()');
    insert into resultats (test, reussi, detail)
    values ('B verrouille : seul son espace se ferme, celui de A reste ouvert',
            valeur::jsonb ->> 'etat' = 'verrouille'
              and pg_temp.jouer(lea, lea_ordi, etat)::jsonb ->> 'etat' = 'ouvert', valeur);

    valeur := pg_temp.jouer(bruno, bruno_ordi, ouvrir);
    select to_jsonb(e)::text into apres from public.espaces_personnels e where id = espace;
    insert into resultats (test, reussi, detail)
    values ('B envoie le code de A : code faux, compté sur l''espace de B seulement',
            valeur::jsonb = '{"etat": "code_faux", "essais_restants": 4}' and apres = avant,
            valeur);

    for nombre in 1..4 loop
      valeur := pg_temp.jouer(bruno, bruno_ordi, ouvrir);
    end loop;
    select to_jsonb(e)::text into apres from public.espaces_personnels e where id = espace;
    insert into resultats (test, reussi, detail)
    values ('B se trompe 5 fois : B est bloqué, A ne l''est pas',
            valeur::jsonb ->> 'etat' = 'bloque' and apres = avant
              and pg_temp.jouer(lea, lea_ordi, etat)::jsonb ->> 'etat' = 'ouvert', valeur);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('B contre A', false, sqlerrm);
  end;

  -- B essaie directement dans les tables, sans passer par les fonctions.
  for essai in
    select * from (values
      ('B ne lit pas l''espace de A',
       format('select id from public.espaces_personnels where id = %L', espace)),
      ('B ne modifie pas l''espace de A',
       format('update public.espaces_personnels set essais_rates = 5 where id = %L', espace)),
      ('B ne supprime pas l''espace de A',
       format('delete from public.espaces_personnels where id = %L', espace)),
      ('B ne lit pas l''ouverture de A',
       format('select espace_id from public.ouvertures_espace where session_id = %L', lea_ordi)),
      ('B ne modifie pas l''ouverture de A',
       format('update public.ouvertures_espace set derniere_activite = now() where session_id = %L',
              lea_ordi)),
      ('B ne supprime pas l''ouverture de A',
       format('delete from public.ouvertures_espace where session_id = %L', lea_ordi))
    ) as t (test, commande)
  loop
    begin
      perform set_config('request.jwt.claims', json_build_object(
        'sub', bruno, 'role', 'authenticated', 'session_id', bruno_ordi)::text, true);
      execute 'set local role authenticated';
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

  begin
    select to_jsonb(e)::text into apres from public.espaces_personnels e where id = espace;
    select count(*) into nombre from public.ouvertures_espace
    where session_id = lea_ordi and espace_id = espace
      and derniere_activite = now() - interval '5 minutes';
    perform pg_temp.jouer(lea, lea_ordi, 'select public.verrouiller_espace()');
    valeur := pg_temp.jouer(lea, lea_ordi, ouvrir);
    insert into resultats (test, reussi, detail)
    values ('Après tout cela, rien n''a changé chez A, qui ouvre toujours avec son code',
            apres = avant and nombre = 1 and valeur::jsonb ->> 'etat' = 'ouvert', valeur);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('A après les tentatives de B', false, sqlerrm);
  end;

  -- G. La déconnexion et la suppression du compte -----------------------------

  begin
    perform pg_temp.jouer(lea, lea_ordi, ouvrir);
    perform pg_temp.jouer(lea, lea_tel, ouvrir);
    delete from auth.sessions where id = lea_ordi;
    select count(*) into nombre from public.ouvertures_espace where session_id = lea_ordi;
    valeur := pg_temp.jouer(lea, lea_tel, etat);
    insert into resultats (test, reussi, detail)
    values ('Se déconnecter ferme l''espace de cet appareil, pas de l''autre',
            nombre = 0 and valeur::jsonb ->> 'etat' = 'ouvert', valeur);

    delete from auth.users where id = lea;
    select count(*) into nombre from public.espaces_personnels where proprietaire_id = lea;
    insert into resultats (test, reussi)
    values ('Supprimer un compte supprime son espace', nombre = 0);
  exception when others then
    insert into resultats (test, reussi, detail)
    values ('Déconnexion et suppression', false, sqlerrm);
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
