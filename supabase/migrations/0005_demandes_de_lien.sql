-- Migration 0005 : les demandes de lien « Mot de passe oublié » (story 1.8).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase.
--
-- Ce qu'elle fait :
--   1. crée la table des demandes : une empreinte de l'adresse et une heure ;
--   2. la ferme à tout le monde, clé secrète comprise ;
--   3. crée la seule fonction qui s'en sert : elle accepte 3 demandes par heure
--      et par adresse, et donne l'attente restante à partir de la quatrième.
--
-- L'adresse e-mail n'arrive jamais ici. Le serveur de l'application envoie une
-- empreinte : l'adresse mélangée à un secret que la base ne connaît pas.
-- La fonction ne dit pas si un compte existe : elle ne regarde pas les comptes.
-- Une demande de plus d'une heure est effacée à la demande suivante.

begin;

-- 1. La table -----------------------------------------------------------------

create table public.demandes_lien (
  id bigint generated always as identity primary key,
  empreinte text not null check (empreinte ~ '^[0-9a-f]{64}$'),
  demandee_le timestamptz not null default clock_timestamp()
);

create index demandes_lien_par_empreinte
  on public.demandes_lien (empreinte, demandee_le);

comment on table public.demandes_lien is
  'Demandes de lien de la dernière heure. Aucune adresse e-mail en clair.';

-- 2. Les droits ---------------------------------------------------------------
-- Aucun rôle ne lit ni n'écrit cette table. La RLS, sans aucune règle, refuse
-- aussi tout : c'est voulu.

alter table public.demandes_lien enable row level security;

revoke all on table public.demandes_lien
  from public, anon, authenticated, service_role;

-- 3. La fonction --------------------------------------------------------------

create function public.compter_demande_lien(adresse text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  nombre int;
  premiere timestamptz;
begin
  if adresse is null or adresse !~ '^[0-9a-f]{64}$' then
    raise exception 'EMPREINTE_INVALIDE' using errcode = '22023';
  end if;

  -- Des demandes simultanées pour la même adresse passent une par une.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(adresse, 0));

  delete from public.demandes_lien
  where demandee_le <= clock_timestamp() - interval '1 hour';

  select count(*), min(demandee_le) into nombre, premiere
  from public.demandes_lien where empreinte = adresse;

  -- Une demande refusée n'est pas comptée : l'attente ne s'allonge pas.
  if nombre >= 3 then
    return jsonb_build_object(
      'autorisee', false,
      'secondes', greatest(1, ceil(extract(epoch from
        premiere + interval '1 hour' - clock_timestamp())))::int
    );
  end if;

  insert into public.demandes_lien (empreinte) values (adresse);
  return jsonb_build_object('autorisee', true);
end;
$$;

-- Seul un visiteur l'appelle : une personne qui a oublié son mot de passe n'est
-- pas connectée, et le serveur fait la demande sans session.
revoke all on function public.compter_demande_lien(text)
  from public, anon, authenticated, service_role;
grant execute on function public.compter_demande_lien(text) to anon;

commit;
