-- Vérification de la date de modification dans les listes.
-- À lancer dans le SQL Editor de Supabase, après la migration 0012.
--
-- Le script crée trois comptes fictifs : A ; B, un collaborateur ; un administrateur. Il
-- vérifie la date dans les trois listes, puis que ni B, ni l'administrateur, n'apprennent
-- rien des dossiers personnels de A, son espace ouvert puis verrouillé.
-- Il affiche « OK » ou « ÉCHEC » pour chaque test, puis ANNULE TOUT (rollback, à la fin).
-- Il ne se connecte à aucun compte et ne contient ni mot de passe, ni vrai code.
-- Résultat attendu : « OK » sur les 25 lignes.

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
  lea constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  lea_ordi constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  -- Une fausse preuve : le script ne connaît aucun vrai code.
  creer constant text := 'select public.creer_espace(repeat(''a'', 64)) ->> ''etat''';
  -- « titre=date » pour chaque document du script.
  dates constant text := 'select string_agg((d ->> ''titre'') || ''='' || coalesce((d ->> ''modifie_le'')::date::text, ''vide''), '', '' '
    'order by d ->> ''titre'') from jsonb_array_elements(%s -> ''documents'') as d where d ->> ''titre'' like ''Zorgluba%%''';
  liste constant text := 'public.lister_documents(null, false, 1000)';
  recherche constant text := 'public.chercher_documents(''zorgluba'', ''partage'', null, false, 1000)';
  mes_dossiers constant text := 'public.lister_dossiers_personnels(1000)';
  dans_mon_espace constant text := 'public.chercher_documents(''zorgluba'', ''personnel'', null, false, 1000)';
  essai record;
  valeur text;
  attendu text;
  classement uuid;
  dossier_a uuid;
begin
  if position('modifie_le' in pg_get_functiondef('public.lister_documents(uuid, boolean, integer)'::regprocedure)) = 0 then
    insert into resultats (test, reussi, detail)
    values ('Les listes donnent la date de modification', false,
            'Lancez d''abord supabase/migrations/0012_date_de_modification.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  insert into resultats (test, reussi)
  select 'Les trois listes gardent les droits de la personne', count(*) = 3 and bool_and(not prosecdef)
  from pg_proc
  where oid in ('public.lister_documents(uuid, boolean, integer)'::regprocedure,
                'public.lister_dossiers_personnels(integer)'::regprocedure,
                'public.chercher_documents(text, text, uuid, boolean, integer)'::regprocedure);

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname) into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('lister_documents', 'lister_dossiers_personnels', 'chercher_documents')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('Seul un utilisateur connecté les appelle',
          coalesce(valeur = 'authenticated chercher_documents, authenticated lister_documents, '
                   'authenticated lister_dossiers_personnels', false), coalesce(valeur, 'personne'));

  -- B. Les comptes et les documents -------------------------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (bruno_ordi, bruno, now(), now()), (chef_ordi, chef, now(), now());
  update public.profils set role = 'administrateur' where id = chef;
  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', lea, lea_ordi, creer),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, creer),
    pg_temp.jouer('authenticated', chef, chef_ordi, creer));
  insert into resultats (test, reussi, detail)
  values ('A, B et l''administrateur ouvrent chacun leur espace', valeur = 'ouvert ouvert ouvert', valeur);

  select id into classement from public.categories where not reservee order by nom limit 1;
  insert into public.documents (auteur_id, titre, texte, categorie_id)
  values (lea, 'Zorgluba 1', 'zorgluba', classement), (lea, 'Zorgluba 2', 'zorgluba', classement);
  insert into public.documents (auteur_id, titre, texte, visibilite)
  values (lea, 'Zorgluba 3 secret', 'zorgluba', 'personnel'), (lea, 'Zorgluba 4 secret', 'zorgluba', 'personnel');
  select id into dossier_a from public.documents where auteur_id = lea and titre = 'Zorgluba 4 secret';
  insert into public.documents (auteur_id, titre, texte, visibilite)
  values (bruno, 'Zorgluba 5 de B', 'zorgluba', 'personnel');

  -- A change un document partagé et un dossier, comme avec l'écran.
  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', lea, lea_ordi,
      'update public.documents set texte = ''zorgluba changé'' where titre = ''Zorgluba 2'' returning ''fait'''),
    pg_temp.jouer('authenticated', lea, lea_ordi,
      'update public.documents set texte = ''zorgluba changé'' where titre = ''Zorgluba 4 secret'' returning ''fait'''));
  insert into resultats (test, reussi, detail)
  values ('A modifie un document partagé et un dossier personnel', valeur = 'fait fait', valeur);

  -- C. La date dans les trois listes ------------------------------------------

  attendu := 'Zorgluba 1=vide, Zorgluba 2=' || now()::date;
  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.source
    from (values ('A', lea, lea_ordi), ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values ('la bibliothèque', liste), ('la recherche', recherche)) as e (nom, source)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(dates, essai.source));
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' voit la date dans ' || essai.nom || ', et aucun dossier personnel',
            coalesce(valeur = attendu, false), coalesce(valeur, 'rien'));
  end loop;

  attendu := 'Zorgluba 3 secret=vide, Zorgluba 4 secret=' || now()::date;
  for essai in
    select * from (values ('la liste de ses dossiers', mes_dossiers),
                          ('la recherche dans son espace', dans_mon_espace)) as e (nom, source)
  loop
    valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(dates, essai.source));
    insert into resultats (test, reussi, detail)
    values ('A voit la date dans ' || essai.nom, coalesce(valeur = attendu, false), coalesce(valeur, 'rien'));

    valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(dates, essai.source));
    insert into resultats (test, reussi, detail)
    values ('B, dans ' || essai.nom || ', voit seulement le sien',
            coalesce(valeur = 'Zorgluba 5 de B=vide', false), coalesce(valeur, 'rien'));

    valeur := pg_temp.jouer('authenticated', chef, chef_ordi, format(dates, essai.source));
    insert into resultats (test, reussi, detail)
    values ('L''administrateur, dans ' || essai.nom || ', ne voit rien', valeur is null, coalesce(valeur, 'rien'));
  end loop;

  -- D. L'accès direct à la date d'un dossier de A -----------------------------

  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi))
           as j (nom_joueur, joueur, seance),
         (values ('lire la date', 'select modifie_le from public.documents where id = %L'),
                 ('modifier', 'update public.documents set titre = ''pris'' where id = %L returning ''fait'''),
                 ('supprimer', 'delete from public.documents where id = %L returning ''fait''')) as e (nom, commande)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(essai.commande, dossier_a));
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ne peut pas ' || essai.nom || ' : dossier de A', valeur is null, coalesce(valeur, 'rien'));
  end loop;

  -- E. L'espace de A verrouillé -----------------------------------------------

  perform pg_temp.jouer('authenticated', lea, lea_ordi, 'select public.verrouiller_espace() ->> ''etat''');
  for essai in
    select * from (values ('la liste de ses dossiers', mes_dossiers),
                          ('la recherche dans son espace', dans_mon_espace)) as e (nom, source)
  loop
    valeur := pg_temp.jouer('authenticated', lea, lea_ordi, 'select ' || essai.source || '::text');
    insert into resultats (test, reussi, detail)
    values ('Espace verrouillé : A n''obtient rien de ' || essai.nom, valeur is null, coalesce(valeur, 'rien'));
  end loop;

  select string_agg(titre, ', ' order by titre) into valeur
  from public.documents where auteur_id = lea and visibilite = 'personnel';
  insert into resultats (test, reussi, detail)
  values ('Les dossiers personnels de A n''ont pas changé',
          coalesce(valeur = 'Zorgluba 3 secret, Zorgluba 4 secret', false), coalesce(valeur, 'aucun'));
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
