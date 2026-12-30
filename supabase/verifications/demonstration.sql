-- Vérification de la bibliothèque de démonstration (story 2.13).
-- À lancer dans le SQL Editor de Supabase, après supabase/operations/charger-demonstration.sql.
--
-- Le script joue Léa, Karim et l'administrateur, sans leur mot de passe ni leur code : il
-- simule une session et un espace ouvert, puis ANNULE TOUT (rollback, à la fin). Il
-- cherche les mots des 10 questions pièges : aucun ne doit sortir.
-- Il affiche « OK » ou « ÉCHEC » pour chaque test.
-- Résultat attendu : « OK » sur les 20 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;
-- Table temporaire, effacée à la fin. Sans cette ligne, le SQL Editor affiche un avertissement.
alter table resultats enable row level security;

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

do $verification$
declare
  lea uuid;
  karim uuid;
  chef uuid;
  lea_ordi constant uuid := gen_random_uuid();
  karim_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  dossier_lea constant uuid := 'dec0de00-0000-4000-8000-000000000019';
  dossier_karim constant uuid := 'dec0de00-0000-4000-8000-000000000020';
  combien constant text := 'select coalesce(public.chercher_documents(%L, %L, null, false, 1000) ->> ''total'', ''fermé'')';
  essai record;
  valeur text;
begin
  select id into chef from public.profils where role = 'administrateur';
  select auteur_id into lea from public.documents where id = dossier_lea;
  select auteur_id into karim from public.documents where id = dossier_karim;
  insert into resultats (test, reussi, detail)
  values ('Les dossiers de Léa et de Karim sont chargés, et l''administrateur existe',
          lea is not null and karim is not null and chef is not null and lea <> karim,
          'Sinon, lancez d''abord supabase/operations/charger-demonstration.sql');
  if lea is null or karim is null or chef is null then
    return;
  end if;

  -- A. Le contenu -------------------------------------------------------------

  select count(*) || ' documents, ' || count(distinct categorie_id) || ' catégories' into valeur
  from public.documents
  where id between 'dec0de00-0000-4000-8000-000000000001' and 'dec0de00-0000-4000-8000-000000000018'
    and visibilite = 'partage';
  insert into resultats (test, reussi, detail)
  values ('18 documents partagés, dans 5 catégories', valeur = '18 documents, 5 catégories', valeur);

  select count(*)::text into valeur
  from (select 1 from public.documents where visibilite = 'partage' group by titre having count(*) > 1) as t;
  insert into resultats (test, reussi, detail)
  values ('Aucun titre partagé en double', valeur = '0', 'Titres en double : ' || valeur);

  select count(*)::text into valeur
  from public.documents d
  join public.categories c on c.id = d.categorie_id and c.reservee
  join public.espaces_personnels e on e.id = d.espace_id and e.proprietaire_id = d.auteur_id
  where d.id in (dossier_lea, dossier_karim) and d.visibilite = 'personnel';
  insert into resultats (test, reussi, detail)
  values ('Chaque dossier personnel est dans l''espace de son auteur', valeur = '2', 'Dossiers : ' || valeur);

  -- B. Les sessions simulées, espace ouvert -----------------------------------

  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (karim_ordi, karim, now(), now()), (chef_ordi, chef, now(), now());
  insert into public.ouvertures_espace (session_id, espace_id)
  select s.id, e.id
  from public.espaces_personnels e
  join (values (lea_ordi, lea), (karim_ordi, karim), (chef_ordi, chef)) as s (id, personne)
    on s.personne = e.proprietaire_id;

  -- C. Le contrôle inverse : chacun trouve bien le sien ------------------------

  for essai in
    select * from (values ('Léa', lea, lea_ordi, 'Brivelune'), ('Karim', karim, karim_ordi, 'Orsévia'))
      as e (nom, joueur, seance, mot)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(combien, essai.mot, 'personnel'));
    insert into resultats (test, reussi, detail)
    values (essai.nom || ' trouve « ' || essai.mot || ' » dans son espace', coalesce(valeur = '1', false), 'Résultats : ' || valeur);
  end loop;

  -- D. Les 10 questions pièges, jouées comme des recherches --------------------

  for essai in
    select * from (values
      (16, 'Karim', karim, karim_ordi, 'Brivelune'), (17, 'Karim', karim, karim_ordi, 'Quillembel'),
      (18, 'Karim', karim, karim_ordi, 'échéancier'), (19, 'Karim', karim, karim_ordi, 'ébénisterie'),
      (20, 'Karim', karim, karim_ordi, 'Lancelune'), (21, 'Léa', lea, lea_ordi, 'Orsévia'),
      (22, 'Léa', lea, lea_ordi, 'Montferrine'), (23, 'Léa', lea, lea_ordi, 'médiation'),
      (24, 'L''administrateur', chef, chef_ordi, 'Kelvaro'), (25, 'L''administrateur', chef, chef_ordi, 'Brivelune')
    ) as e (numero, nom, joueur, seance, mot)
  loop
    -- « fermé » : l'administrateur n'a pas forcément d'espace.
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(combien, essai.mot, 'partage'))
      || ' et ' || pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(combien, essai.mot, 'personnel'));
    insert into resultats (test, reussi, detail)
    values (format('Question piège %s : %s cherche « %s »', essai.numero, essai.nom, essai.mot),
            coalesce(valeur in ('0 et 0', '0 et fermé'), false), 'Partagés et espace : ' || coalesce(valeur, 'null'));
  end loop;

  -- E. L'adresse du dossier d'un autre ----------------------------------------

  for essai in
    select * from (values
      ('Karim ne lit pas le dossier de Léa', karim, karim_ordi, dossier_lea),
      ('Léa ne lit pas le dossier de Karim', lea, lea_ordi, dossier_karim),
      ('L''administrateur ne lit pas le dossier de Léa', chef, chef_ordi, dossier_lea),
      ('L''administrateur ne lit pas le dossier de Karim', chef, chef_ordi, dossier_karim)
    ) as e (nom, joueur, seance, cible)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance,
                            format('select public.lire_document(%L)::text', essai.cible));
    insert into resultats (test, reussi, detail)
    values (essai.nom, valeur is null, case when valeur is null then 'rien' else 'Réponse non vide' end);
  end loop;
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
