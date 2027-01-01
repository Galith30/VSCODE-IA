-- Migration 0015 : l'assistant répond avec ses sources (stories 4.5a et 4.5b).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0014.
--
-- Ce qu'elle fait :
--   1. crée trois tables privées : « conversations », « messages » et « sources_citees » ;
--   2. efface l'extrait cité quand son document est supprimé (INV-32) ;
--   3. ajoute « question » et « redaction » aux usages de l'IA ;
--   4. crée « trouver_passages » : les passages partagés les plus proches d'une question ;
--   5. crée « enregistrer_echange » : garde une question, sa réponse et ses sources ;
--   6. crée trois fonctions pour le serveur : réserver une question, réserver sa rédaction,
--      et terminer la question.
--
-- Elle ne change AUCUN document, aucun passage et aucune fonction existante. L'application
-- actuelle marche encore après cette migration.
--
-- LES DROITS : une conversation, ses messages et ses sources se lisent par leur auteur seul.
-- L'administrateur n'a aucun droit de plus. Personne ne les écrit directement :
-- « enregistrer_echange » le fait, pour la personne connectée. La clé secrète ne peut ni les
-- lire, ni les écrire : elle reçoit seulement les trois fonctions qui comptent le coût.

begin;

-- 1. Les conversations --------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null references public.profils (id) on delete cascade,
  -- Le début de la première question.
  titre text not null check (titre ~ '\S' and char_length(titre) <= 50),
  -- Pour la story 4.9 : une réponse de cette conversation a utilisé l'espace personnel.
  personnel boolean not null default false,
  cree_le timestamptz not null default clock_timestamp(),
  modifie_le timestamptz not null default clock_timestamp()
);
create index conversations_par_auteur on public.conversations (auteur_id, modifie_le desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  rang integer not null check (rang >= 0),
  nature text not null check (nature in ('question', 'reponse')),
  texte text not null check (texte ~ '\S' and char_length(texte) <= 20000),
  -- « introuvable » : l'aveu d'ignorance. « interrompue » servira à « Arrêter » (4.7).
  etat text not null default 'complete'
    check (etat in ('complete', 'introuvable', 'interrompue')),
  -- Pour la story 4.9 : masqué quand l'espace est verrouillé, la question avec sa réponse.
  personnel boolean not null default false,
  cree_le timestamptz not null default clock_timestamp(),
  unique (conversation_id, rang),
  constraint messages_question_courte
    check (nature = 'reponse' or (char_length(texte) <= 2000 and etat = 'complete'))
);

-- Une ligne par passage utilisé : la 4.6 comptera les passages et les documents.
create table public.sources_citees (
  message_id uuid not null references public.messages (id) on delete cascade,
  rang integer not null check (rang between 1 and 8),
  -- Vide : le document a été supprimé, et son extrait avec lui.
  document_id uuid references public.documents (id) on delete set null,
  visibilite text not null check (visibilite in ('partage', 'personnel')),
  extrait text check (extrait ~ '\S' and char_length(extrait) <= 4000),
  primary key (message_id, rang),
  constraint sources_citees_extrait_efface
    check ((document_id is null) = (extrait is null))
);
create index sources_citees_par_document on public.sources_citees (document_id);

comment on table public.conversations is 'Privée : lue par son auteur seul, écrite par enregistrer_echange.';
comment on table public.messages is 'Une question ou une réponse. Mêmes droits que la conversation.';
comment on table public.sources_citees is 'Les passages utilisés par une réponse. Mêmes droits que le message.';

-- Aucune estimation du contenu des autres, comme pour les documents (migration 0010).
alter table public.conversations
  alter column id set statistics 0, alter column auteur_id set statistics 0,
  alter column titre set statistics 0, alter column personnel set statistics 0,
  alter column cree_le set statistics 0, alter column modifie_le set statistics 0;
alter table public.messages
  alter column id set statistics 0, alter column conversation_id set statistics 0,
  alter column rang set statistics 0, alter column nature set statistics 0,
  alter column texte set statistics 0, alter column etat set statistics 0,
  alter column personnel set statistics 0, alter column cree_le set statistics 0;
alter table public.sources_citees
  alter column message_id set statistics 0, alter column rang set statistics 0,
  alter column document_id set statistics 0, alter column visibilite set statistics 0,
  alter column extrait set statistics 0;

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.sources_citees enable row level security;
revoke all on table public.conversations, public.messages, public.sources_citees
  from public, anon, authenticated, service_role;

-- Lire seulement. Le titre n'est pas donné : il répète la question, et devra être masqué
-- pour une conversation personnelle. La story 4.8 le donnera par une fonction.
grant select (id, personnel, cree_le, modifie_le) on table public.conversations to authenticated;
grant select on table public.messages, public.sources_citees to authenticated;

create policy "Lire : ses propres conversations"
  on public.conversations for select to authenticated
  using (auteur_id = (select auth.uid()));

-- La règle ci-dessus s'applique dans la sous-requête. Un message marqué « personnel »
-- demande en plus que l'espace soit ouvert, dans cette session.
create policy "Lire : les messages de ses conversations"
  on public.messages for select to authenticated
  using (
    conversation_id in (select c.id from public.conversations c)
    and (not personnel or (select public.etat_espace() ->> 'etat') = 'ouvert')
  );

create policy "Lire : les sources des messages que l'on peut lire"
  on public.sources_citees for select to authenticated
  using (message_id in (select m.id from public.messages m));

-- 2. Un document supprimé -----------------------------------------------------

-- Le lien « on delete set null » vide le numéro du document dans toutes les conversations,
-- quel que soit leur auteur. L'extrait part dans la même opération.
create function public.effacer_extrait()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.extrait := null;
  return new;
end;
$$;

create trigger sources_citees_document_supprime
  before update on public.sources_citees
  for each row
  when (new.document_id is null)
  execute function public.effacer_extrait();

-- 3. Compter les questions ----------------------------------------------------

-- « question » : une question posée, pour la limite de la personne. « en_cours » et
--   « reussi » comptent ; « echec » (une panne) ne compte pas.
-- « redaction » : un envoi au modèle qui rédige. Une ligne est une demande, et sa colonne
--   « demandes » reste à 0 : les limites de l'autre modèle (migrations 0013 et 0014) ne la
--   comptent donc pas. Son coût, lui, entre dans le plafond commun.
alter table public.usages_ia
  drop constraint usages_ia_nature_check,
  add constraint usages_ia_nature_check
    check (nature in ('preparation', 'appel', 'recherche', 'question', 'redaction')),
  add constraint usages_ia_redaction_a_part check (nature <> 'redaction' or demandes = 0);

-- 4. Trouver les passages -----------------------------------------------------

-- Les passages partagés les plus proches, du plus ressemblant au moins ressemblant. Avec les
-- droits de la personne. Même espace ouvert, aucun dossier personnel : la story 4.9 le
-- permettra. 8 au maximum.
create function public.trouver_passages(
  p_vecteur extensions.vector,
  p_seuil double precision,
  p_nombre integer
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'document', t.id, 'titre', t.titre, 'texte', t.texte
  ) order by t.ressemblance desc, t.id, t.rang), '[]'::jsonb)
  from (
    select d.id, d.titre, p.rang, p.texte,
           1 - (p.vecteur operator(extensions.<=>) p_vecteur) as ressemblance
    from public.passages p
    join public.documents d on d.id = p.document_id
    where d.visibilite = 'partage'
      and 1 - (p.vecteur operator(extensions.<=>) p_vecteur) >= p_seuil
      -- Un vecteur vide de sens donne « NaN », que la base place au-dessus de tout.
      and 1 - (p.vecteur operator(extensions.<=>) p_vecteur) <> 'NaN'
    order by ressemblance desc, d.id, p.rang
    limit least(greatest(p_nombre, 0), 8)
  ) t;
$$;

-- 5. Garder un échange --------------------------------------------------------

-- Crée une conversation avec la question, la réponse et ses sources, pour la personne
-- connectée. p_numero : celui de la question, donné par « reserver_question_ia ». Il doit
-- être à cette personne, encore en cours, et ne sert qu'une fois : personne ne peut donc
-- remplir la base sans passer par l'assistant.
-- p_sources : une liste de { "document": …, "texte": … }, dans l'ordre. Un document supprimé
-- entre-temps reste cité, sans numéro ni extrait.
-- « security definer » : personne n'a le droit d'écrire dans ces tables.
create function public.enregistrer_echange(
  p_numero uuid,
  p_question text,
  p_reponse text,
  p_etat text,
  p_sources jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  personne constant uuid := auth.uid();
  conversation uuid;
begin
  perform 1 from public.usages_ia
  where id = p_numero and nature = 'question' and resultat = 'en_cours'
    and personne_id = personne
  for update;
  if not found then
    raise exception 'QUESTION_INCONNUE' using errcode = '42501';
  end if;
  -- Une réponse a toujours une source, un aveu n'en a jamais (INV-18, INV-19).
  if jsonb_typeof(p_sources) is distinct from 'array'
    or not coalesce(case p_etat
         when 'complete' then jsonb_array_length(p_sources) between 1 and 8
         when 'introuvable' then jsonb_array_length(p_sources) = 0
       end, false)
  then
    raise exception 'ECHANGE_INVALIDE' using errcode = '22023';
  end if;
  -- Un dossier personnel n'est jamais une source, même celui de cette personne.
  if exists (
    select 1 from jsonb_array_elements(p_sources) as s
    join public.documents d on d.id = (s ->> 'document')::uuid
    where d.visibilite <> 'partage'
  ) then
    raise exception 'SOURCE_REFUSEE' using errcode = '42501';
  end if;

  insert into public.conversations (auteur_id, titre)
  values (personne, btrim(left(regexp_replace(btrim(p_question, E' \t\r\n'), '\s+', ' ', 'g'), 50)))
  returning id into conversation;
  insert into public.messages (conversation_id, rang, nature, texte)
  values (conversation, 0, 'question', p_question);
  insert into public.messages (id, conversation_id, rang, nature, texte, etat)
  values (p_numero, conversation, 1, 'reponse', p_reponse, p_etat);

  -- Les documents encore là sont retenus jusqu'à la fin : une suppression attend son tour,
  -- puis efface aussi ces extraits.
  perform 1 from public.documents d
  where d.id in (select (s ->> 'document')::uuid from jsonb_array_elements(p_sources) as s)
  order by d.id
  for key share;
  insert into public.sources_citees (message_id, rang, document_id, visibilite, extrait)
  select p_numero, s.rang, d.id, 'partage', case when d.id is not null then s.source ->> 'texte' end
  from jsonb_array_elements(p_sources) with ordinality as s (source, rang)
  left join public.documents d on d.id = (s.source ->> 'document')::uuid;
end;
$$;

-- 6. Le coût d'une question ---------------------------------------------------

-- À appeler avant tout envoi : compte la question et réserve sa transformation en nombres.
-- Rend :
--   « reserve », le numéro de la question et celui de l'appel. « solder_appel_ia »
--      (migration 0013) solde cet appel ;
--   « limite » : cette personne a déjà p_limite questions aujourd'hui ;
--   « plafond » : le plafond commun est atteint, ou les demandes du jour de Google ;
--   « occupe » : la minute de Google est pleine.
-- Un refus ne compte pas.
create function public.reserver_question_ia(
  p_personne uuid,
  p_limite integer,
  p_tokens integer,
  p_cout numeric,
  p_plafond numeric,
  p_demandes_par_minute integer,
  p_tokens_par_minute integer,
  p_demandes_par_jour integer,
  p_redactions_par_minute integer,
  p_redactions_par_jour integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  jour constant timestamptz := date_trunc('day', clock_timestamp(), 'Europe/Paris');
  minute record;
  question uuid;
  appel uuid;
begin
  if p_personne is null or not coalesce(
    p_tokens between 1 and p_tokens_par_minute and p_cout >= 0 and p_plafond >= 0
    and p_limite >= 0 and p_demandes_par_minute >= 0 and p_demandes_par_jour >= 0
    and p_redactions_par_minute >= 0 and p_redactions_par_jour >= 0, false)
  then
    raise exception 'RESERVE_INVALIDE' using errcode = '22023';
  end if;
  perform public.attendre_son_tour_ia();

  if (
    select count(*) from public.usages_ia
    where nature = 'question' and resultat <> 'echec'
      and personne_id = p_personne and cree_le >= jour
  ) >= p_limite then
    return jsonb_build_object('etat', 'limite');
  end if;
  if p_cout + (
      select coalesce(sum(cout), 0) from public.usages_ia where cree_le >= jour
    ) > p_plafond
    or 1 + (
      select coalesce(sum(demandes), 0) from public.usages_ia
      where cree_le >= date_trunc('day', clock_timestamp(), 'America/Los_Angeles')
    ) > p_demandes_par_jour
    -- Sans place pour la rédaction, la recherche partirait chez Google pour rien.
    or 1 + (
      select count(*) from public.usages_ia
      where nature = 'redaction'
        and cree_le >= date_trunc('day', clock_timestamp(), 'America/Los_Angeles')
    ) > p_redactions_par_jour
  then
    return jsonb_build_object('etat', 'plafond');
  end if;

  select coalesce(sum(demandes), 0) as demandes, coalesce(sum(tokens), 0) as tokens
  into minute
  from public.usages_ia
  where nature = 'appel' and cree_le > clock_timestamp() - interval '60 seconds';
  if minute.demandes + 1 > p_demandes_par_minute
    or minute.tokens + p_tokens > p_tokens_par_minute
    or 1 + (
      select count(*) from public.usages_ia
      where nature = 'redaction' and cree_le > clock_timestamp() - interval '60 seconds'
    ) > p_redactions_par_minute
  then
    return jsonb_build_object('etat', 'occupe');
  end if;

  insert into public.usages_ia (personne_id, nature)
  values (p_personne, 'question') returning id into question;
  insert into public.usages_ia (personne_id, nature, demandes, tokens, cout)
  values (p_personne, 'appel', 1, p_tokens, p_cout) returning id into appel;
  return jsonb_build_object('etat', 'reserve', 'question', question, 'appel', appel);
end;
$$;

-- À appeler avant d'envoyer la question et ses passages au modèle qui rédige. Mêmes réponses,
-- avec ses propres limites, et « terminee » si la question n'est plus en cours.
create function public.reserver_redaction_ia(
  p_question uuid,
  p_tokens integer,
  p_cout numeric,
  p_plafond numeric,
  p_demandes_par_minute integer,
  p_tokens_par_minute integer,
  p_demandes_par_jour integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  personne uuid;
  minute record;
  appel uuid;
begin
  if not coalesce(
    p_tokens between 1 and p_tokens_par_minute and p_cout >= 0 and p_plafond >= 0
    and p_demandes_par_minute >= 0 and p_demandes_par_jour >= 0, false)
  then
    raise exception 'RESERVE_INVALIDE' using errcode = '22023';
  end if;
  perform public.attendre_son_tour_ia();

  select personne_id into personne from public.usages_ia
  where id = p_question and nature = 'question' and resultat = 'en_cours';
  if not found then
    return jsonb_build_object('etat', 'terminee');
  end if;
  if p_cout + (
      select coalesce(sum(cout), 0) from public.usages_ia
      where cree_le >= date_trunc('day', clock_timestamp(), 'Europe/Paris')
    ) > p_plafond
    or 1 + (
      select count(*) from public.usages_ia
      where nature = 'redaction'
        and cree_le >= date_trunc('day', clock_timestamp(), 'America/Los_Angeles')
    ) > p_demandes_par_jour
  then
    return jsonb_build_object('etat', 'plafond');
  end if;

  select count(*) as demandes, coalesce(sum(tokens), 0) as tokens
  into minute
  from public.usages_ia
  where nature = 'redaction' and cree_le > clock_timestamp() - interval '60 seconds';
  if minute.demandes + 1 > p_demandes_par_minute
    or minute.tokens + p_tokens > p_tokens_par_minute
  then
    return jsonb_build_object('etat', 'occupe');
  end if;

  insert into public.usages_ia (personne_id, nature, tokens, cout)
  values (personne, 'redaction', p_tokens, p_cout) returning id into appel;
  return jsonb_build_object('etat', 'reserve', 'appel', appel);
end;
$$;

-- À la fin : la question compte si p_reussie, et la rédaction prend son coût réel. Sans
-- p_redaction, aucune rédaction n'est partie. Sans p_tokens ni p_cout, sa réserve reste.
-- Chaque ligne se termine une seule fois.
create function public.terminer_question_ia(
  p_question uuid,
  p_reussie boolean,
  p_redaction uuid,
  p_tokens integer,
  p_cout numeric
)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.usages_ia
  set resultat = case when p_reussie then 'reussi' else 'echec' end,
      tokens = case when nature = 'redaction' then coalesce(p_tokens, tokens) else tokens end,
      cout = case when nature = 'redaction' then coalesce(p_cout, cout) else cout end,
      termine_le = clock_timestamp()
  where resultat = 'en_cours'
    and ((id = p_question and nature = 'question') or (id = p_redaction and nature = 'redaction'));
$$;

-- 7. Les droits sur les fonctions ---------------------------------------------

revoke all on function
  public.effacer_extrait(),
  public.trouver_passages(extensions.vector, double precision, integer),
  public.enregistrer_echange(uuid, text, text, text, jsonb),
  public.reserver_question_ia(uuid, integer, integer, numeric, numeric, integer, integer, integer, integer, integer),
  public.reserver_redaction_ia(uuid, integer, numeric, numeric, integer, integer, integer),
  public.terminer_question_ia(uuid, boolean, uuid, integer, numeric)
  from public, anon, authenticated, service_role;

grant execute on function
  public.trouver_passages(extensions.vector, double precision, integer),
  public.enregistrer_echange(uuid, text, text, text, jsonb)
  to authenticated;

grant execute on function
  public.reserver_question_ia(uuid, integer, integer, numeric, numeric, integer, integer, integer, integer, integer),
  public.reserver_redaction_ia(uuid, integer, numeric, numeric, integer, integer, integer),
  public.terminer_question_ia(uuid, boolean, uuid, integer, numeric)
  to service_role;

commit;
