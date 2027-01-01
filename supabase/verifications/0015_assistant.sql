-- Vérification de sécurité de l'assistant (stories 4.5a et 4.5b).
-- À lancer dans le SQL Editor de Supabase, après la migration 0015.
--
-- Le script crée trois comptes fictifs : A, B, un collaborateur, et un administrateur. Chacun
-- a sa propre conversation et son espace ouvert. B, puis l'administrateur, s'attaquent aux
-- conversations, aux messages et aux sources de A. Viennent ensuite les passages, les
-- documents supprimés et les limites. Il affiche « OK » ou « ÉCHEC » pour chaque test, puis
-- ANNULE TOUT (rollback, à la fin).
-- Il n'appelle pas l'IA : les vecteurs sont faux. Il ne se connecte à aucun compte et ne
-- contient ni clé, ni mot de passe, ni vrai code. Vos données ne sont pas touchées.
-- Résultat attendu : « OK » sur les 71 lignes.

begin;

create temporary table resultats (
  numero int generated always as identity,
  test text not null,
  reussi boolean not null,
  detail text not null default ''
) on commit drop;

-- Joue une commande à la place d'une session. Une erreur rend « REFUS » et son
-- code, sans rien garder de la commande. Disparaît avec le rollback.
create function pg_temp.jouer(role_joue text, compte uuid, seance uuid, commande text)
returns text
language plpgsql
as $$
declare
  reponse text;
begin
  perform set_config('request.jwt.claims', json_strip_nulls(json_build_object(
    'sub', compte, 'role', role_joue, 'session_id', seance))::text, true);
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

-- Le serveur, avec la clé secrète : sans personne ni session dans son jeton.
create function pg_temp.serveur(commande text)
returns text
language sql
as $$
  select pg_temp.jouer('service_role', null, null, commande);
$$;

-- Un vecteur fictif : proche de 1 veut dire « du même sujet » que la recherche.
create function pg_temp.vecteur(ressemblance double precision)
returns text
language sql
as $$
  select '[' || string_agg((case i when 700 then ressemblance
                                   when 701 then sqrt(1 - ressemblance * ressemblance)
                                   else 0 end)::text, ',' order by i) || ']'
  from generate_series(1, 768) as i;
$$;

-- Le serveur prépare un document. Chaque passage a son texte et sa ressemblance.
create function pg_temp.preparer(document uuid, personne uuid, seance uuid, textes text[], notes double precision[])
returns text
language plpgsql
as $$
declare
  debut jsonb;
begin
  debut := pg_temp.serveur(format('select public.commencer_preparation(%L, %L, %L, 1000, true)',
                                  document, personne, seance));
  return (debut ->> 'etat') || coalesce(' ' || pg_temp.serveur(format(
    'select public.enregistrer_preparation(%L, %L, %L, %L)', debut ->> 'preparation', personne, seance,
    (select jsonb_agg(jsonb_build_object('texte', t, 'vecteur', pg_temp.vecteur(n)) order by r)
     from unnest(textes, notes) with ordinality as x (t, n, r)))), '');
exception when others then
  return coalesce(debut::text, '') || ' erreur ' || sqlerrm;
end;
$$;

do $verification$
declare
  lea constant uuid := gen_random_uuid();
  bruno constant uuid := gen_random_uuid();
  chef constant uuid := gen_random_uuid();
  lea_ordi constant uuid := gen_random_uuid();
  lea_tel constant uuid := gen_random_uuid();
  bruno_ordi constant uuid := gen_random_uuid();
  chef_ordi constant uuid := gen_random_uuid();
  -- De fausses preuves : le script ne connaît aucun vrai code.
  creer constant text := 'select public.creer_espace(repeat(''a'', 64)) ->> ''etat''';
  ouvrir constant text := 'select public.ouvrir_espace(repeat(''a'', 64)) ->> ''etat''';
  verrouiller constant text := 'select public.verrouiller_espace() ->> ''etat''';
  cherche constant text := pg_temp.vecteur(1);
  textes constant text := 'select string_agg(p ->> ''texte'', '', '' order by n) from jsonb_array_elements('
    'public.trouver_passages(%L, %s, %s)) with ordinality as e (p, n)';
  -- Une question de 100 tokens et une rédaction de 5 000, sous les vraies limites.
  poser constant text := 'select public.reserver_question_ia(%L, %s, %s, %s, %s, %s, 30000, %s, 100, 500)';
  rediger constant text := 'select public.reserver_redaction_ia(%L, %s, %s, %s, %s, 250000, %s)';
  garder constant text := 'select public.enregistrer_echange(%L, %L, %L, %L, %L)';
  essai record;
  valeur text;
  autre text;
  ouvert text;
  verrouille text;
  avant text;
  categorie uuid;
  partage uuid;
  second uuid;
  dossier_a uuid;
  question_a uuid;
  question_b uuid;
  question_c uuid;
  question uuid;
  conversation_a uuid;
  redaction uuid;
  sources jsonb;
begin
  if to_regprocedure('public.terminer_question_ia(uuid, boolean, uuid, integer, numeric)') is null then
    insert into resultats (test, reussi, detail)
    values ('Les tables de l''assistant existent', false, 'Lancez d''abord supabase/migrations/0015_assistant.sql');
    return;
  end if;

  -- A. Les réglages -----------------------------------------------------------

  for essai in
    select * from (values
      ('conversations', 'authenticated SELECT cree_le, authenticated SELECT id, authenticated SELECT modifie_le, authenticated SELECT personnel'),
      ('messages', 'authenticated SELECT *'),
      ('sources_citees', 'authenticated SELECT *')
    ) as t (nom, attendu)
  loop
    select string_agg(droit, ', ' order by droit) into valeur from (
      select r.nom_role || ' ' || d.droit || ' *' as droit
      from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
           (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) as d (droit)
      where has_table_privilege(r.nom_role, 'public.' || essai.nom, d.droit)
      union all
      select r.nom_role || ' ' || d.droit || ' ' || a.attname
      from (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role),
           (values ('SELECT'), ('INSERT'), ('UPDATE'), ('REFERENCES')) as d (droit),
           pg_attribute a
      where a.attrelid = ('public.' || essai.nom)::regclass and a.attnum > 0 and not a.attisdropped
        and has_column_privilege(r.nom_role, a.attrelid, a.attnum, d.droit)
        and not has_table_privilege(r.nom_role, a.attrelid, d.droit)
    ) x;
    insert into resultats (test, reussi, detail)
    values ('Table « ' || essai.nom || ' » : protégée, et lecture seule pour une personne connectée, rien pour la clé secrète',
            coalesce(valeur = essai.attendu, false)
            and (select relrowsecurity from pg_class where oid = ('public.' || essai.nom)::regclass),
            coalesce(valeur, 'aucun droit'));
  end loop;

  select string_agg(r.nom_role || ' ' || p.proname, ', ' order by r.nom_role, p.proname) into valeur
  from pg_proc p, (values ('anon'), ('authenticated'), ('service_role')) as r (nom_role)
  where p.pronamespace = 'public'::regnamespace
    and p.proname in ('effacer_extrait', 'trouver_passages', 'enregistrer_echange',
                      'reserver_question_ia', 'reserver_redaction_ia', 'terminer_question_ia')
    and has_function_privilege(r.nom_role, p.oid, 'EXECUTE');
  insert into resultats (test, reussi, detail)
  values ('Une personne connectée cherche et garde son échange ; la clé secrète compte seulement',
          coalesce(valeur = 'authenticated enregistrer_echange, authenticated trouver_passages, '
            'service_role reserver_question_ia, service_role reserver_redaction_ia, service_role terminer_question_ia', false),
          coalesce(valeur, 'personne'));

  insert into resultats (test, reussi)
  select 'La recherche des passages garde les droits de la personne', count(*) = 1 and not bool_or(prosecdef)
  from pg_proc where pronamespace = 'public'::regnamespace and proname = 'trouver_passages';

  -- B. Les comptes, les documents et un échange chacun ------------------------

  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values
    (lea, 'authenticated', 'authenticated',
     'verification-a-' || lea || '@example.invalid', '{"nom": "Compte Fictif A"}'),
    (bruno, 'authenticated', 'authenticated',
     'verification-b-' || bruno || '@example.invalid', '{"nom": "Compte Fictif B"}'),
    (chef, 'authenticated', 'authenticated',
     'verification-c-' || chef || '@example.invalid', '{"nom": "Compte Fictif C"}');
  insert into auth.sessions (id, user_id, created_at, updated_at)
  values (lea_ordi, lea, now(), now()), (lea_tel, lea, now(), now()),
         (bruno_ordi, bruno, now(), now()), (chef_ordi, chef, now(), now());
  update public.profils set role = 'administrateur' where id = chef;
  select id into categorie from public.categories where not reservee order by id limit 1;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, creer);
  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, creer);
  perform pg_temp.jouer('authenticated', chef, chef_ordi, creer);

  partage := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) values (''Partagé de B'', ''Texte'', %L) returning id', categorie));
  second := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(
    'insert into public.documents (titre, texte, categorie_id) values (''Second de B'', ''Texte'', %L) returning id', categorie));
  dossier_a := pg_temp.jouer('authenticated', lea, lea_ordi,
    'insert into public.documents (titre, texte, visibilite) values (''Zygomor de A'', ''Zygomor'', ''personnel'') returning id');
  valeur := concat_ws(', ',
    pg_temp.preparer(partage, bruno, bruno_ordi, '{Passage 2,Passage 1,Loin}', '{0.9991,0.9992,0.2}'),
    pg_temp.preparer(second, bruno, bruno_ordi, '{3,4,5,6,7,8,9}', '{0.99,0.98,0.97,0.96,0.95,0.94,0.93}'),
    pg_temp.preparer(dossier_a, lea, lea_ordi, '{Zygomor}', '{1}'));
  insert into resultats (test, reussi, detail)
  values ('Trois documents fictifs sont préparés',
          valeur = 'commencee enregistree, commencee enregistree, commencee enregistree', valeur);

  delete from public.usages_ia;
  question_a := pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  question_b := pg_temp.serveur(format(poser, bruno, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  question_c := pg_temp.serveur(format(poser, chef, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  sources := jsonb_build_array(jsonb_build_object('document', partage, 'texte', 'Extrait secret de A'));

  -- Avant que A ne garde son échange : son numéro ne sert à personne d'autre.
  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format(garder, question_a, 'Q', 'R', 'complete', sources)),
    pg_temp.jouer('authenticated', chef, chef_ordi, format(garder, question_a, 'Q', 'R', 'complete', sources)),
    pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, gen_random_uuid(), 'Q', 'R', 'complete', sources)),
    pg_temp.jouer('anon', null, null, format(garder, question_a, 'Q', 'R', 'complete', sources)),
    pg_temp.serveur(format(garder, question_a, 'Q', 'R', 'complete', sources)));
  insert into resultats (test, reussi, detail)
  values ('Ni B, ni l''administrateur, ni un visiteur, ni la clé secrète n''écrivent à la place de A',
          valeur = 'REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501', valeur);

  perform pg_temp.jouer('authenticated', lea, lea_ordi,
    format(garder, question_a, E'  Question   secrète\nde A, avec une suite assez longue pour être coupée', 'Réponse secrète de A', 'complete', sources));
  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, format(garder, question_b, 'Question de B', 'Réponse de B', 'complete', sources));
  perform pg_temp.jouer('authenticated', chef, chef_ordi, format(garder, question_c, 'Question de C', 'Réponse de C', 'complete', sources));
  select conversation_id into conversation_a from public.messages where id = question_a;

  for essai in
    select * from (values ('A', lea, lea_ordi), ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi)) as j (nom, joueur, seance)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance,
      'select (select count(*) from public.conversations) || '' '' || (select count(*) from public.messages) || '' '' '
      '|| (select count(*) from public.sources_citees)');
    insert into resultats (test, reussi, detail)
    values (essai.nom || ' lit sa conversation, ses deux messages et sa source, et rien d''autre',
            coalesce(valeur = '1 2 1', false), coalesce(valeur, 'rien'));
  end loop;

  select string_agg(format('%s/%s/%s/%s', m.rang, m.nature, m.etat, m.texte), ' | ' order by m.rang) || ' | ' || c.titre
  into valeur from public.messages m join public.conversations c on c.id = m.conversation_id
  where c.id = conversation_a group by c.titre;
  insert into resultats (test, reussi, detail)
  values ('L''échange de A est gardé en entier ; le titre est le début de la question',
          coalesce(valeur like '0/question/complete/  Question%| 1/reponse/complete/Réponse secrète de A | Question secrète de A, avec une suite%', false)
          and (select char_length(titre) <= 50 from public.conversations where id = conversation_a), valeur);

  -- C. B, puis l'administrateur, contre A -------------------------------------
  -- Ils connaissent les numéros de A, ce qui n'arrive pas en vrai. Chaque tentative est
  -- jouée deux fois : l'espace de A ouvert, puis verrouillé.

  select md5(string_agg(x, '|' order by x)) into avant from (
    select c::text as x from public.conversations c where id = conversation_a
    union all select m::text from public.messages m where conversation_id = conversation_a
    union all select s::text from public.sources_citees s where message_id = question_a) t;
  for essai in
    select j.nom_joueur, j.joueur, j.seance, e.nom, e.commande, e.attendu
    from (values ('B', bruno, bruno_ordi), ('L''administrateur', chef, chef_ordi)) as j (nom_joueur, joueur, seance),
         (values
      ('ne lit pas la conversation de A', format('select id::text from public.conversations where id = %L', conversation_a), 'rien'),
      ('ne lit aucun titre', 'select string_agg(titre, '','') from public.conversations', 'REFUS 42501'),
      ('ne lit pas les messages de A', format('select string_agg(texte, '','') from public.messages where conversation_id = %L or id = %L', conversation_a, question_a), 'rien'),
      ('ne lit pas les sources de A', format('select string_agg(extrait, '','') from public.sources_citees where message_id = %L', question_a), 'rien'),
      ('ne modifie pas la conversation de A', format('update public.conversations set personnel = true where id = %L returning id', conversation_a), 'REFUS 42501'),
      ('ne modifie pas un message de A', format('update public.messages set texte = ''x'' where id = %L returning id', question_a), 'REFUS 42501'),
      ('ne modifie pas une source de A', format('update public.sources_citees set extrait = ''x'' where message_id = %L returning rang', question_a), 'REFUS 42501'),
      ('ne supprime pas la conversation de A', format('delete from public.conversations where id = %L returning id', conversation_a), 'REFUS 42501'),
      ('ne supprime pas un message de A', format('delete from public.messages where id = %L returning id', question_a), 'REFUS 42501'),
      ('ne supprime pas une source de A', format('delete from public.sources_citees where message_id = %L returning rang', question_a), 'REFUS 42501'),
      ('ne crée pas une conversation au nom de A', format('insert into public.conversations (auteur_id, titre) values (%L, ''x'') returning id', lea), 'REFUS 42501'),
      ('n''ajoute pas un message dans la conversation de A', format('insert into public.messages (conversation_id, rang, nature, texte) values (%L, 2, ''question'', ''x'') returning id', conversation_a), 'REFUS 42501'),
      ('n''ajoute pas une source à une réponse de A', format('insert into public.sources_citees (message_id, rang, document_id, visibilite, extrait) values (%L, 2, %L, ''partage'', ''x'') returning rang', question_a, partage), 'REFUS 42501'),
      ('ne garde pas un échange avec le numéro de A', format(garder, question_a, 'x', 'x', 'complete', sources), 'REFUS 42501')
    ) as e (nom, commande, attendu)
  loop
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    ouvert := coalesce(pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande), 'rien');
    perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
    verrouille := coalesce(pg_temp.jouer('authenticated', essai.joueur, essai.seance, essai.commande), 'rien');
    insert into resultats (test, reussi, detail)
    values (essai.nom_joueur || ' ' || essai.nom, ouvert = essai.attendu and verrouille = essai.attendu,
            'Espace de A ouvert : ' || ouvert || ' ; verrouillé : ' || verrouille);
  end loop;
  select md5(string_agg(x, '|' order by x)) into valeur from (
    select c::text as x from public.conversations c where id = conversation_a
    union all select m::text from public.messages m where conversation_id = conversation_a
    union all select s::text from public.sources_citees s where message_id = question_a) t;
  insert into resultats (test, reussi) values ('Après ces tentatives, rien n''a changé chez A', valeur = avant);

  valeur := concat_ws(' ',
    pg_temp.jouer('anon', null, null, 'select count(*) from public.conversations'),
    pg_temp.jouer('anon', null, null, 'select count(*) from public.messages'),
    pg_temp.jouer('anon', null, null, 'select count(*) from public.sources_citees'),
    pg_temp.serveur('select count(*) from public.conversations'),
    pg_temp.serveur('select count(*) from public.messages'),
    pg_temp.serveur('select count(*) from public.sources_citees'));
  insert into resultats (test, reussi, detail)
  values ('Un visiteur et la clé secrète ne lisent aucune des trois tables',
          valeur = 'REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501', valeur);

  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', lea, lea_ordi, format('update public.messages set texte = ''x'' where id = %L returning id', question_a)),
    pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, question_a, 'Q', 'R', 'complete', sources)));
  insert into resultats (test, reussi, detail)
  values ('A elle-même ne réécrit pas une réponse, et son numéro ne sert qu''une fois',
          valeur = 'REFUS 42501 REFUS 23505', valeur);

  -- D. Prêt pour la 4.9 : une réponse personnelle est masquée -----------------

  begin
    update public.messages set personnel = true where conversation_id = conversation_a;
    autre := 'select (select count(*) from public.messages) || '' '' || (select count(*) from public.sources_citees)';
    perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
    valeur := concat_ws(' / ',
      pg_temp.jouer('authenticated', lea, lea_ordi, autre),
      pg_temp.jouer('authenticated', lea, lea_tel, autre),
      pg_temp.jouer('authenticated', bruno, bruno_ordi, format('select count(*) from public.messages where conversation_id = %L', conversation_a)));
    perform pg_temp.jouer('authenticated', lea, lea_ordi, verrouiller);
    valeur := valeur || ' / ' || pg_temp.jouer('authenticated', lea, lea_ordi, autre);
    raise exception 'annuler' using errcode = 'P0999';
  exception when sqlstate 'P0999' then
    null;
  end;
  insert into resultats (test, reussi, detail)
  values ('Un message marqué personnel : lu par A, espace ouvert ; ni sur un autre appareil, ni par B, ni verrouillé',
          coalesce(valeur = '2 1 / 0 0 / 0 / 0 0', false), coalesce(valeur, 'rien'));

  -- E. Les passages donnés à l'IA ---------------------------------------------

  perform pg_temp.jouer('authenticated', lea, lea_ordi, ouvrir);
  for essai in
    select * from (values
      ('A, son espace ouvert, ne reçoit pas son propre dossier personnel', lea, lea_ordi),
      ('B ne reçoit pas le dossier personnel de A', bruno, bruno_ordi),
      ('L''administrateur non plus', chef, chef_ordi)
    ) as e (nom, joueur, seance)
  loop
    valeur := pg_temp.jouer('authenticated', essai.joueur, essai.seance, format(textes, cherche, 0.999, 8));
    insert into resultats (test, reussi, detail)
    values (essai.nom, coalesce(valeur = 'Passage 1, Passage 2', false), coalesce(valeur, 'rien'));
  end loop;
  -- Vos vrais documents ne comptent pas : le vecteur fictif ne ressemble à aucun d'eux.
  valeur := pg_temp.jouer('authenticated', bruno, bruno_ordi, format(textes, cherche, 0.9, 100));
  insert into resultats (test, reussi, detail)
  values ('8 passages au plus, du plus proche au moins proche',
          coalesce(valeur = 'Passage 1, Passage 2, 3, 4, 5, 6, 7, 8', false), coalesce(valeur, 'rien'));
  valeur := concat_ws(' ',
    coalesce(pg_temp.jouer('authenticated', bruno, bruno_ordi, format(textes, cherche, 1.01, 8)), 'rien'),
    coalesce(pg_temp.jouer('authenticated', bruno, bruno_ordi, format(textes, '[' || repeat('0,', 767) || '0]', -1, 8)), 'rien'),
    pg_temp.jouer('anon', null, null, format(textes, cherche, 0, 8)), pg_temp.serveur(format(textes, cherche, 0, 8)));
  insert into resultats (test, reussi, detail)
  values ('Rien sous le seuil, rien pour un vecteur vide, rien pour un visiteur ni pour la clé secrète',
          valeur = 'rien rien REFUS 42501 REFUS 42501', valeur);

  -- F. Ce qu'un échange peut contenir -----------------------------------------

  question := pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  for essai in
    select * from (values
      ('Une réponse sans source est refusée', 'Q', 'complete', '[]'::jsonb, 'REFUS 22023'),
      ('Un aveu avec une source est refusé', 'Q', 'introuvable', sources, 'REFUS 22023'),
      ('Un état inventé est refusé', 'Q', 'autre', sources, 'REFUS 22023'),
      ('Plus de 8 sources sont refusées', 'Q', 'complete', (select jsonb_agg(sources -> 0) from generate_series(1, 9)), 'REFUS 22023'),
      ('Une question de 2 001 caractères est refusée', repeat('a', 2001), 'complete', sources, 'REFUS 23514'),
      ('Un dossier personnel est refusé comme source, même celui de A',
       'Q', 'complete', jsonb_build_array(jsonb_build_object('document', dossier_a, 'texte', 'Zygomor')), 'REFUS 42501')
    ) as e (nom, texte, etat, citees, attendu)
  loop
    valeur := pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, question, essai.texte, 'R', essai.etat, essai.citees));
    insert into resultats (test, reussi, detail)
    values (essai.nom, coalesce(valeur = essai.attendu, false), coalesce(valeur, 'accepté'));
  end loop;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, question, 'Q', 'Pas trouvé', 'introuvable', '[]'));
  insert into resultats (test, reussi)
  select 'Un aveu sans source est gardé', count(*) = 1 from public.messages where id = question and etat = 'introuvable';

  -- G. Un document supprimé ---------------------------------------------------
  -- B supprime son document, cité par A, par l'administrateur et par lui-même.

  question := pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  perform pg_temp.jouer('authenticated', bruno, bruno_ordi, format('delete from public.documents where id = %L returning id', partage));
  select count(*) || ' ' || count(document_id) || ' ' || count(extrait) into valeur
  from public.sources_citees where message_id in (question_a, question_b, question_c);
  insert into resultats (test, reussi, detail)
  values ('Document supprimé : son extrait est effacé chez tout le monde, la source reste',
          valeur = '3 0 0', 'Sources, documents, extraits : ' || valeur);
  insert into resultats (test, reussi)
  select 'La réponse déjà écrite reste', texte = 'Réponse secrète de A' from public.messages where id = question_a;
  perform pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, question, 'Q', 'R', 'complete',
    sources || jsonb_build_object('document', second, 'texte', 'Gardé')));
  select string_agg(rang || ' ' || coalesce(extrait, 'vide'), ', ' order by rang) into valeur
  from public.sources_citees where message_id = question;
  insert into resultats (test, reussi, detail)
  values ('Supprimé juste avant l''enregistrement : cité sans extrait', coalesce(valeur = '1 vide, 2 Gardé', false), coalesce(valeur, 'rien'));

  -- H. Les limites ------------------------------------------------------------
  -- Le compteur du jour est vidé, dans ce script seulement : le rollback rend tout.

  delete from public.usages_ia;
  insert into public.usages_ia (personne_id, nature, resultat) select lea, 'question', 'reussi' from generate_series(1, 28);
  insert into public.usages_ia (personne_id, nature, resultat) select lea, 'question', 'echec' from generate_series(1, 5);
  insert into public.usages_ia (personne_id, nature, resultat, cree_le)
  values (lea, 'question', 'reussi', date_trunc('day', now(), 'Europe/Paris') - interval '1 second');
  question := pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'question';
  valeur := concat_ws(' ',
    pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(poser, bruno, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('La 30e question part, pas la 31e. Ni les pannes, ni celles d''hier, ni celles de B ne comptent',
          question is not null and valeur = 'reserve limite reserve', valeur);
  perform pg_temp.serveur(format('select public.terminer_question_ia(%L, false, null, null, null)', question));
  valeur := pg_temp.serveur(format(poser, lea, 30, 100, 0.00002, 1, 100, 1000))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Une panne rend la question à la personne', coalesce(valeur = 'reserve', false), coalesce(valeur, 'rien'));

  delete from public.usages_ia;
  question := pg_temp.serveur(format(poser, lea, 30, 100, 0.1, 1, 100, 1000))::jsonb ->> 'question';
  valeur := pg_temp.serveur(format(rediger, question, 5000, 0.95, 1, 15, 500))::jsonb ->> 'etat';
  redaction := pg_temp.serveur(format(rediger, question, 5000, 0.9, 1, 15, 500))::jsonb ->> 'appel';
  valeur := concat_ws(' ', valeur, redaction is not null,
    pg_temp.serveur(format(poser, bruno, 30, 100, 0.00001, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format('select public.reserver_recherche_ia(%L, %L, false, 100, 100, 0.00001, 1, 100, 30000, 1000)', bruno, bruno_ordi))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('Plafond commun de 1 $ : rédactions, questions et recherches ensemble, pour tout le monde',
          valeur = 'plafond t plafond limite', valeur);

  perform pg_temp.serveur(format('select public.terminer_question_ia(%L, true, %L, 1234, 0.002)', question, redaction));
  perform pg_temp.serveur(format('select public.terminer_question_ia(%L, false, %L, 9, 9)', question, redaction));
  select string_agg(nature || ' ' || resultat || ' ' || tokens || ' ' || cout::float, ', ' order by nature) into valeur
  from public.usages_ia where id in (question, redaction);
  insert into resultats (test, reussi, detail)
  values ('À la fin, le coût réel remplace la réserve, une seule fois', valeur = 'question reussi 0 0, redaction reussi 1234 0.002', valeur);
  valeur := concat_ws(' ',
    pg_temp.serveur(format(rediger, question, 5000, 0, 1, 15, 500))::jsonb ->> 'etat',
    pg_temp.jouer('authenticated', lea, lea_ordi, format(garder, question, 'Q', 'R', 'introuvable', '[]')));
  insert into resultats (test, reussi, detail)
  values ('Une question terminée ne sert plus : ni rédaction, ni échange', valeur = 'terminee REFUS 42501', valeur);

  delete from public.usages_ia;
  question := pg_temp.serveur(format(poser, lea, 30, 100, 0, 1, 100, 1000))::jsonb ->> 'question';
  insert into public.usages_ia (personne_id, nature, tokens) select bruno, 'redaction', 1000 from generate_series(1, 14);
  valeur := concat_ws(' ',
    pg_temp.serveur(format(rediger, question, 236001, 0, 1, 15, 500))::jsonb ->> 'etat',
    pg_temp.serveur(format(rediger, question, 5000, 0, 1, 15, 14))::jsonb ->> 'etat',
    pg_temp.serveur(format(rediger, question, 5000, 0, 1, 15, 500))::jsonb ->> 'etat',
    pg_temp.serveur(format(rediger, question, 5000, 0, 1, 15, 500))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('Rédaction : 15 demandes par minute, tokens par minute et demandes du jour respectés',
          valeur = 'occupe plafond reserve occupe', valeur);
  valeur := concat_ws(' ',
    pg_temp.serveur(format('select public.reserver_question_ia(%L, 30, 1, 0, 1, 100, 30000, 1000, 15, 500)', bruno))::jsonb ->> 'etat',
    pg_temp.serveur(format('select public.reserver_question_ia(%L, 30, 1, 0, 1, 100, 30000, 1000, 100, 15)', bruno))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('Sans place pour la rédaction, la question est refusée avant sa recherche', valeur = 'occupe plafond', valeur);
  valeur := pg_temp.serveur(format(poser, bruno, 30, 29899, 0, 1, 2, 2))::jsonb ->> 'etat';
  insert into resultats (test, reussi, detail)
  values ('Les rédactions ne prennent pas la place des recherches chez Google', coalesce(valeur = 'reserve', false), coalesce(valeur, 'rien'));
  valeur := concat_ws(' ',
    pg_temp.serveur(format(poser, chef, 30, 1, 0, 1, 2, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(poser, chef, 30, 2, 0, 1, 100, 1000))::jsonb ->> 'etat',
    pg_temp.serveur(format(poser, chef, 30, 1, 0, 1, 100, 2))::jsonb ->> 'etat');
  insert into resultats (test, reussi, detail)
  values ('Question : demandes et tokens par minute, et demandes du jour respectés', valeur = 'occupe occupe plafond', valeur);

  valeur := concat_ws(' ',
    pg_temp.serveur(format(poser, lea, 30, 0, 0, 1, 100, 1000)), pg_temp.serveur(format(poser, lea, 30, 100, -1, 1, 100, 1000)),
    pg_temp.serveur(format(poser, lea, 'null', 100, 0, 1, 100, 1000)), pg_temp.serveur(format(rediger, question, 0, 0, 1, 15, 500)),
    pg_temp.serveur(format(rediger, question, 100, 0, 'null', 15, 500)));
  insert into resultats (test, reussi, detail)
  values ('Une réserve vide, négative ou incomplète est refusée',
          valeur = 'REFUS 22023 REFUS 22023 REFUS 22023 REFUS 22023 REFUS 22023', valeur);
  valeur := concat_ws(' ',
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format(poser, bruno, 30, 100, 0, 1, 100, 1000)),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format(poser, lea, 30, 100, 0, 1, 100, 1000)),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format(rediger, question, 100, 0, 1, 15, 500)),
    pg_temp.jouer('authenticated', bruno, bruno_ordi, format('select public.terminer_question_ia(%L, false, null, 0, 0)', question)));
  insert into resultats (test, reussi, detail)
  values ('Une personne ne touche pas au compteur, ni au sien, ni à celui de A',
          valeur = 'REFUS 42501 REFUS 42501 REFUS 42501 REFUS 42501', valeur);

  select string_agg(proname, ', ' order by proname) into valeur from pg_proc
  where pronamespace = 'public'::regnamespace
    and proname in ('reserver_question_ia', 'reserver_redaction_ia')
    and prosrc ~ 'perform public\.attendre_son_tour_ia\(\)';
  insert into resultats (test, reussi, detail)
  values ('Deux réserves au même moment passent l''une après l''autre',
          coalesce(valeur = 'reserver_question_ia, reserver_redaction_ia', false), coalesce(valeur, 'rien'));

  -- I. Un compte supprimé -----------------------------------------------------

  delete from auth.users where id = chef;
  insert into resultats (test, reussi)
  select 'Un compte supprimé emporte ses conversations', count(*) = 0 from public.messages where id = question_c;
exception when others then
  reset role;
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
