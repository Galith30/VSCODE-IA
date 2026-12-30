-- Migration 0013 : préparer les documents pour l'IA et limiter son coût (stories 4.1 et 4.2).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0012.
--
-- Ce qu'elle fait :
--   1. active l'extension « vector » (pgvector), qui range des suites de nombres ;
--   2. ajoute à chaque document un statut : en préparation, prêt ou erreur ;
--   3. crée la table « passages » : les morceaux d'un document et leur vecteur. Un
--      passage se lit exactement quand son document se lit : pour un dossier personnel,
--      par son auteur seul, espace ouvert. Personne ne les écrit directement ;
--   4. crée la table « usages_ia » : ce que coûte chaque appel, sans aucun texte.
--      Personne ne la lit ni ne l'écrit directement ;
--   5. crée cinq fonctions pour le serveur, et une pour lire les statuts.
--
-- LA CLÉ SECRÈTE sert ici pour la première fois. Elle ne reçoit AUCUN droit sur les
-- deux nouvelles tables, ni sur les documents : seulement le droit d'appeler les cinq
-- fonctions. Celles-ci vérifient elles-mêmes la personne, et l'espace pour un dossier
-- personnel. Un navigateur, connecté ou non, ne peut pas les appeler.
-- Supabase donne d'office d'autres pouvoirs à cette clé, hors de ces tables : les fichiers
-- et les comptes. L'application ne s'en sert pas, mais la clé doit rester sur le serveur.
--
-- Les documents déjà présents ne changent pas : ils n'ont pas de statut, et la story 4.3
-- s'en occupera. La version actuelle de l'application marche encore après cette migration.

begin;

-- 1. L'extension --------------------------------------------------------------

create extension if not exists vector with schema extensions;

-- 2. Le statut d'un document --------------------------------------------------

alter table public.documents
  -- Vide : le document n'a jamais été présenté à l'IA.
  add column statut text
    constraint documents_statut check (statut in ('en_preparation', 'pret', 'erreur')),
  -- « limite » ne dit pas laquelle : tous lisent la raison d'un document partagé, et la
  -- limite d'une personne compte aussi ses dossiers personnels.
  add column raison_erreur text
    constraint documents_raison_erreur check (raison_erreur in (
      'ia_indisponible', 'trop_de_demandes', 'limite', 'espace_verrouille')),
  -- Le numéro de la préparation en cours. Une autre préparation, ou un texte changé
  -- entre-temps, le remplace : l'ancienne ne peut alors plus rien écrire.
  add column preparation uuid,
  -- La dernière nouvelle de la préparation. Sans nouvelle depuis 2 minutes, elle est
  -- considérée comme arrêtée (AD-7).
  add column signale_le timestamptz,
  add constraint documents_raison_presente
    check ((statut is not distinct from 'erreur') = (raison_erreur is not null));

comment on column public.documents.statut is
  'La préparation pour l''IA. Écrite par la base seule. Vide : jamais présenté à l''IA.';

-- Pas de statistiques, comme pour les autres colonnes (migration 0010, section 0).
alter table public.documents
  alter column statut set statistics 0,
  alter column raison_erreur set statistics 0,
  alter column preparation set statistics 0,
  alter column signale_le set statistics 0;

-- 3. Les passages -------------------------------------------------------------

create table public.passages (
  document_id uuid not null references public.documents (id) on delete cascade,
  rang integer not null check (rang >= 0),
  texte text not null check (texte ~ '\S' and char_length(texte) <= 4000),
  vecteur extensions.vector(768) not null,
  primary key (document_id, rang)
);

comment on table public.passages is
  'Les morceaux d''un document et leur vecteur. Écrits par les fonctions de préparation seules.';

-- Toujours pour la même raison : aucune estimation du nombre de dossiers personnels.
alter table public.passages
  alter column document_id set statistics 0,
  alter column rang set statistics 0,
  alter column texte set statistics 0,
  alter column vecteur set statistics 0;

alter table public.passages enable row level security;
revoke all on table public.passages from public, anon, authenticated, service_role;
grant select on table public.passages to authenticated;

-- La règle de lecture des documents (migration 0010) s'applique dans la sous-requête :
-- un document invisible ne rend rien, donc ses passages non plus. L'écriture avec « = »
-- plutôt que « exists » garde très vague l'estimation que donne l'API de Supabase. La même
-- condition, répétée en texte, la rend inutilisable : un gros dossier personnel ajoute des
-- centaines de passages, et ferait sinon bouger ce nombre.
create policy "Lire : les passages d'un document que l'on peut lire"
  on public.passages
  for select
  to authenticated
  using (
    document_id = (select d.id from public.documents d where d.id = document_id)
    and document_id::text = (select d.id::text from public.documents d where d.id = document_id)
  );

-- 4. Les usages ---------------------------------------------------------------

create table public.usages_ia (
  id uuid primary key default gen_random_uuid(),
  -- Un compte supprimé garde sa part dans le total du jour.
  personne_id uuid references public.profils (id) on delete set null,
  -- « preparation » : une préparation commencée. « appel » : un envoi à Gemini.
  nature text not null check (nature in ('preparation', 'appel')),
  demandes integer not null default 0 check (demandes >= 0),
  tokens integer not null default 0 check (tokens >= 0),
  -- En dollars. D'abord le maximum possible, puis le coût réel.
  cout numeric(12, 8) not null default 0 check (cout >= 0),
  resultat text not null default 'en_cours'
    check (resultat in ('en_cours', 'reussi', 'echec')),
  cree_le timestamptz not null default clock_timestamp(),
  termine_le timestamptz
);

create index usages_ia_par_date on public.usages_ia (cree_le);
create index usages_ia_par_personne on public.usages_ia (personne_id, cree_le);

comment on table public.usages_ia is
  'Ce que consomme l''IA, sans aucun texte ni numéro de document. Fermée à tous les rôles.';

alter table public.usages_ia enable row level security;
revoke all on table public.usages_ia from public, anon, authenticated, service_role;

-- 5. Quand un document change -------------------------------------------------

-- Un document ajouté ou changé par une personne connectée attend sa préparation. Depuis
-- le SQL Editor (données de démonstration), personne ne le préparerait : pas de statut.
create function public.attendre_preparation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.statut := case when auth.uid() is not null then 'en_preparation' end;
  new.raison_erreur := null;
  new.preparation := null;
  new.signale_le := case when auth.uid() is not null then clock_timestamp() end;
  return new;
end;
$$;

create trigger documents_statut_ajout
  before insert on public.documents
  for each row
  execute function public.attendre_preparation();

-- Le titre compte aussi : il est envoyé à l'IA avec chaque passage.
create trigger documents_statut_modification
  before update on public.documents
  for each row
  when (old.titre is distinct from new.titre
        or old.texte is distinct from new.texte
        or old.fichier is distinct from new.fichier)
  execute function public.attendre_preparation();

-- Les anciens passages partent dans la même opération que le changement (INV-26).
-- « security definer » : personne n'a le droit d'effacer un passage. À la suppression
-- d'un document, c'est le lien « on delete cascade » qui les retire.
create function public.retirer_anciens_passages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.passages where document_id = new.id;
  return null;
end;
$$;

create trigger documents_passages_perimes
  after update on public.documents
  for each row
  when (old.titre is distinct from new.titre
        or old.texte is distinct from new.texte
        or old.fichier is distinct from new.fichier)
  execute function public.retirer_anciens_passages();

-- 6. Les fonctions du serveur -------------------------------------------------
-- Le serveur dit pour qui il travaille, et dans quelle session : il l'a vérifié auprès
-- de Supabase juste avant. La base vérifie ensuite les droits de cette personne.

-- « espace_est_ouvert » (migration 0003) lit la personne dans son jeton. Avec la clé
-- secrète, il n'y en a pas : mêmes trois conditions, avec la personne donnée. Interne.
create function public.espace_ouvert_pour(p_espace uuid, p_personne uuid, p_session uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.ouvertures_espace o
    join public.espaces_personnels e on e.id = o.espace_id
    where e.id = p_espace
      and e.proprietaire_id = p_personne
      and o.session_id = p_session
      and o.derniere_activite > clock_timestamp() - interval '15 minutes'
  );
$$;

-- Une seule réserve à la fois : deux demandes simultanées ne peuvent pas prendre
-- ensemble la dernière place. Interne.
create function public.attendre_son_tour_ia()
returns void
language sql
volatile
set search_path = ''
as $$
  select pg_advisory_xact_lock(20130013);
$$;

-- Commence une préparation, si cette personne peut modifier ce document. Rend :
--   « commencee » et le numéro de la préparation ;
--   « deja » : rien à faire, ou une préparation est déjà en route ;
--   « limite » : cette personne a commencé p_limite préparations aujourd'hui ;
--   « verrouille » : c'est son dossier, mais son espace n'est pas ouvert ;
--   « introuvable » : absent ou interdit, sans distinction.
-- Sans p_relance (après un enregistrement), seul un document qui attend est pris : changer
-- une catégorie ne relance pas un document en erreur.
create function public.commencer_preparation(
  p_document uuid,
  p_personne uuid,
  p_session uuid,
  p_limite integer,
  p_relance boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.documents;
  nombre integer;
  numero constant uuid := gen_random_uuid();
begin
  perform public.attendre_son_tour_ia();
  select * into d from public.documents where id = p_document for update;
  if not found then
    return jsonb_build_object('etat', 'introuvable');
  end if;

  if d.visibilite = 'personnel' then
    if d.auteur_id is distinct from p_personne then
      return jsonb_build_object('etat', 'introuvable');
    end if;
    if not public.espace_ouvert_pour(d.espace_id, p_personne, p_session) then
      -- Tout juste enregistré, puis verrouillé : l'attente s'arrête, avec sa raison.
      if d.statut = 'en_preparation' and d.preparation is null then
        update public.documents
        set statut = 'erreur', raison_erreur = 'espace_verrouille', signale_le = null
        where id = d.id;
      end if;
      return jsonb_build_object('etat', 'verrouille');
    end if;
  elsif d.auteur_id is distinct from p_personne and not exists (
    select 1 from public.profils where id = p_personne and role = 'administrateur'
  ) then
    return jsonb_build_object('etat', 'introuvable');
  end if;

  if d.statut = 'pret'
    or (d.statut = 'en_preparation' and d.preparation is not null
        and d.signale_le > clock_timestamp() - interval '2 minutes')
    or (not p_relance and d.statut is distinct from 'en_preparation')
  then
    return jsonb_build_object('etat', 'deja');
  end if;

  -- La journée commence à minuit, heure de Paris.
  select count(*) into nombre
  from public.usages_ia
  where nature = 'preparation' and personne_id = p_personne
    and cree_le >= date_trunc('day', clock_timestamp(), 'Europe/Paris');
  if nombre >= p_limite then
    update public.documents
    set statut = 'erreur', raison_erreur = 'limite', preparation = null, signale_le = null
    where id = d.id;
    return jsonb_build_object('etat', 'limite');
  end if;

  -- Même numéro : un refus du plafond pourra la retirer du compte.
  insert into public.usages_ia (id, personne_id, nature, resultat, termine_le)
  values (numero, p_personne, 'preparation', 'reussi', clock_timestamp());
  update public.documents
  set statut = 'en_preparation', raison_erreur = null, preparation = numero,
      signale_le = clock_timestamp()
  where id = d.id;
  return jsonb_build_object('etat', 'commencee', 'preparation', numero);
end;
$$;

-- À appeler avant CHAQUE envoi à Gemini : réserve son coût maximum. Rend :
--   « reserve » et le numéro de l'appel : l'envoi peut partir ;
--   « attendre » et un nombre de secondes : la minute de Google est pleine ;
--   « limite » : le plafond commun, ou les demandes du jour de Google ;
--   « verrouille » : l'espace s'est fermé, le texte ne doit pas partir ;
--   « depassee » : le document a changé, ou a été supprimé.
-- p_session : celle de la personne qui a commencé. Les limites viennent du fichier de
-- réglages du serveur.
create function public.reserver_appel_ia(
  p_preparation uuid,
  p_personne uuid,
  p_session uuid,
  p_demandes integer,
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
  d public.documents;
  minute record;
  appel uuid;
begin
  -- Un envoi plus gros que la minute de Google attendrait sans fin.
  if p_demandes not between 1 and p_demandes_par_minute
    or p_tokens not between 1 and p_tokens_par_minute
    or not (p_cout >= 0) or not (p_plafond >= 0)
  then
    raise exception 'RESERVE_INVALIDE' using errcode = '22023';
  end if;

  perform public.attendre_son_tour_ia();
  select * into d from public.documents where preparation = p_preparation for update;
  if not found or d.statut is distinct from 'en_preparation' then
    return jsonb_build_object('etat', 'depassee');
  end if;
  if d.visibilite = 'personnel'
    and not public.espace_ouvert_pour(d.espace_id, p_personne, p_session)
  then
    return jsonb_build_object('etat', 'verrouille');
  end if;

  -- Le plafond commun suit la journée de Paris ; la limite de Google, celle du Pacifique.
  if p_cout + (
      select coalesce(sum(cout), 0) from public.usages_ia
      where cree_le >= date_trunc('day', clock_timestamp(), 'Europe/Paris')
    ) > p_plafond
    or p_demandes + (
      select coalesce(sum(demandes), 0) from public.usages_ia
      where cree_le >= date_trunc('day', clock_timestamp(), 'America/Los_Angeles')
    ) > p_demandes_par_jour
  then
    -- Un refus ne compte pas dans les préparations de la personne.
    delete from public.usages_ia where id = p_preparation and nature = 'preparation';
    return jsonb_build_object('etat', 'limite');
  end if;

  update public.documents set signale_le = clock_timestamp() where id = d.id;

  select coalesce(sum(demandes), 0) as demandes, coalesce(sum(tokens), 0) as tokens,
         min(cree_le) as debut
  into minute
  from public.usages_ia
  where nature = 'appel' and cree_le > clock_timestamp() - interval '60 seconds';
  if minute.demandes + p_demandes > p_demandes_par_minute
    or minute.tokens + p_tokens > p_tokens_par_minute
  then
    return jsonb_build_object('etat', 'attendre', 'secondes', greatest(1, ceil(
      extract(epoch from minute.debut + interval '60 seconds' - clock_timestamp())))::int);
  end if;

  insert into public.usages_ia (personne_id, nature, demandes, tokens, cout)
  values (p_personne, 'appel', p_demandes, p_tokens, p_cout)
  returning id into appel;
  return jsonb_build_object('etat', 'reserve', 'appel', appel);
end;
$$;

-- Après l'envoi : remplace la réserve par le coût réel. Sans p_tokens ni p_cout (Google ne
-- les a pas donnés), la réserve reste. Un appel se solde une seule fois. Les demandes
-- restent comptées, même refusées par Google.
create function public.solder_appel_ia(
  p_appel uuid,
  p_reussi boolean,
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
  set resultat = case when p_reussi then 'reussi' else 'echec' end,
      tokens = coalesce(p_tokens, tokens),
      cout = coalesce(p_cout, cout),
      termine_le = clock_timestamp()
  where id = p_appel and nature = 'appel' and resultat = 'en_cours';
$$;

-- Range tous les passages d'un coup, et rend le document « Prêt ». Rien n'est écrit si le
-- document a changé (« depassee ») ou si l'espace s'est fermé (« verrouille »).
-- p_passages : une liste de { "texte": …, "vecteur": [768 nombres] }, dans l'ordre.
create function public.enregistrer_preparation(
  p_preparation uuid,
  p_personne uuid,
  p_session uuid,
  p_passages jsonb
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.documents;
begin
  if jsonb_typeof(p_passages) is distinct from 'array' or jsonb_array_length(p_passages) = 0 then
    raise exception 'PASSAGES_ABSENTS' using errcode = '22023';
  end if;
  select * into d from public.documents where preparation = p_preparation for update;
  if not found or d.statut is distinct from 'en_preparation' then
    return 'depassee';
  end if;
  if d.visibilite = 'personnel'
    and not public.espace_ouvert_pour(d.espace_id, p_personne, p_session)
  then
    return 'verrouille';
  end if;

  delete from public.passages where document_id = d.id;
  insert into public.passages (document_id, rang, texte, vecteur)
  select d.id, p.rang - 1, p.passage ->> 'texte',
         (p.passage ->> 'vecteur')::extensions.vector(768)
  from jsonb_array_elements(p_passages) with ordinality as p (passage, rang);
  update public.documents
  set statut = 'pret', preparation = null, signale_le = null
  where id = d.id;
  return 'enregistree';
end;
$$;

-- Note l'échec d'une préparation, seulement si c'est encore la bonne.
create function public.echouer_preparation(p_preparation uuid, p_raison text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.documents
  set statut = 'erreur', raison_erreur = p_raison, preparation = null, signale_le = null
  where preparation = p_preparation and statut = 'en_preparation';
$$;

-- 7. Lire les statuts ---------------------------------------------------------

-- Le statut des documents demandés, avec les droits de la personne : un document qu'elle
-- ne peut pas lire n'est pas dans la réponse. Sans nouvelle depuis 2 minutes, une
-- préparation est « interrompue ».
create function public.lire_statuts(p_ids uuid[])
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id,
    'statut', case when d.arretee then 'erreur' else d.statut end,
    'raison', case when d.arretee then 'interrompue' else d.raison_erreur end
  )), '[]'::jsonb)
  from (
    select id, statut, raison_erreur,
           statut = 'en_preparation'
             and signale_le < clock_timestamp() - interval '2 minutes' as arretee
    from public.documents
    where id = any (p_ids[1:1000]) and statut is not null
  ) d;
$$;

-- 8. Les droits sur les fonctions ---------------------------------------------

revoke all on function
  public.attendre_preparation(),
  public.retirer_anciens_passages(),
  public.espace_ouvert_pour(uuid, uuid, uuid),
  public.attendre_son_tour_ia(),
  public.commencer_preparation(uuid, uuid, uuid, integer, boolean),
  public.reserver_appel_ia(uuid, uuid, uuid, integer, integer, numeric, numeric, integer, integer, integer),
  public.solder_appel_ia(uuid, boolean, integer, numeric),
  public.enregistrer_preparation(uuid, uuid, uuid, jsonb),
  public.echouer_preparation(uuid, text),
  public.lire_statuts(uuid[])
  from public, anon, authenticated, service_role;

grant execute on function public.lire_statuts(uuid[]) to authenticated;

-- La clé secrète : ces cinq fonctions, et rien d'autre.
grant execute on function
  public.commencer_preparation(uuid, uuid, uuid, integer, boolean),
  public.reserver_appel_ia(uuid, uuid, uuid, integer, integer, numeric, numeric, integer, integer, integer),
  public.solder_appel_ia(uuid, boolean, integer, numeric),
  public.enregistrer_preparation(uuid, uuid, uuid, jsonb),
  public.echouer_preparation(uuid, text)
  to service_role;

commit;
