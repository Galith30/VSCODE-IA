-- Migration 0003 : les espaces personnels (stories 1.5, 1.6 et 1.7).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase.
--
-- Ce qu'elle fait :
--   1. crée la table des espaces : l'empreinte du code, les essais, le blocage ;
--   2. crée la table des ouvertures : quelle session a ouvert quel espace ;
--   3. ferme ces deux tables à tout le monde, clé secrète comprise ;
--   4. crée les seules fonctions qui permettent de s'en servir. Chacune agit
--      uniquement sur l'espace de la personne connectée.
--
-- Le code à 6 chiffres n'arrive jamais ici. Le serveur de l'application envoie
-- une « preuve » : le code mélangé à un secret que la base ne connaît pas. La
-- base n'en garde qu'une empreinte lente. Une base volée ne suffit donc pas pour
-- retrouver un code, et un navigateur ne peut pas fabriquer de preuve.
--
-- Aucune fonction ne change un code : il est définitif (INV-24).

begin;

-- 1. Les espaces --------------------------------------------------------------

create table public.espaces_personnels (
  id uuid primary key default gen_random_uuid(),
  proprietaire_id uuid not null unique references auth.users (id) on delete cascade,
  empreinte_code text not null,
  essais_rates smallint not null default 0 check (essais_rates between 0 and 5),
  bloque_jusqu_a timestamptz,
  cree_le timestamptz not null default now()
);

comment on table public.espaces_personnels is
  'Un espace par compte. Lisible seulement par les fonctions de la base.';

-- 2. Les ouvertures -----------------------------------------------------------
-- Quand une session se ferme (déconnexion), Supabase supprime sa ligne dans
-- auth.sessions : l'ouverture disparaît avec elle.

create table public.ouvertures_espace (
  session_id uuid primary key references auth.sessions (id) on delete cascade,
  espace_id uuid not null references public.espaces_personnels (id) on delete cascade,
  derniere_activite timestamptz not null default now()
);

create index ouvertures_espace_par_espace on public.ouvertures_espace (espace_id);

comment on table public.ouvertures_espace is
  'Quelle session a ouvert quel espace, et sa dernière activité.';

-- 3. Les droits ---------------------------------------------------------------
-- Aucun rôle ne lit ni n'écrit ces tables. La RLS, sans aucune règle, refuse
-- aussi tout : c'est voulu.

alter table public.espaces_personnels enable row level security;
alter table public.ouvertures_espace enable row level security;

revoke all on table public.espaces_personnels, public.ouvertures_espace
  from public, anon, authenticated, service_role;

-- 4. Les fonctions ------------------------------------------------------------

-- La session de la personne qui demande, lue dans son jeton signé.
create function public.session_en_cours()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif(auth.jwt() ->> 'session_id', '')::uuid;
$$;

-- La seule réponse à « cet espace est-il ouvert ? » (E01-REQ-35). Les règles
-- des documents personnels l'utiliseront. Il faut trois choses : être le
-- propriétaire, avoir ouvert l'espace dans cette session, et une activité de
-- moins de 15 minutes selon l'horloge de la base.
create function public.espace_est_ouvert(espace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.ouvertures_espace o
    join public.espaces_personnels e on e.id = o.espace_id
    where e.id = espace
      and e.proprietaire_id = auth.uid()
      and o.session_id = public.session_en_cours()
      and o.derniere_activite > now() - interval '15 minutes'
  );
$$;

-- L'état de mon espace : a_creer, verrouille, bloque ou ouvert.
create function public.etat_espace()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  mon_espace public.espaces_personnels;
  activite timestamptz;
begin
  select * into mon_espace
  from public.espaces_personnels where proprietaire_id = auth.uid();

  if not found then
    return jsonb_build_object('etat', 'a_creer');
  end if;

  if public.espace_est_ouvert(mon_espace.id) then
    select derniere_activite into activite
    from public.ouvertures_espace where session_id = public.session_en_cours();
    return jsonb_build_object(
      'etat', 'ouvert',
      'secondes', greatest(0, floor(extract(epoch from
        activite + interval '15 minutes' - clock_timestamp())))::int
    );
  end if;

  if mon_espace.bloque_jusqu_a > clock_timestamp() then
    return jsonb_build_object(
      'etat', 'bloque',
      'secondes', ceil(extract(epoch from
        mon_espace.bloque_jusqu_a - clock_timestamp()))::int
    );
  end if;

  return jsonb_build_object('etat', 'verrouille');
end;
$$;

-- Crée mon espace et l'ouvre pour cette session. Si l'espace existe déjà, rien
-- ne change : son code ne peut pas être remplacé.
create function public.creer_espace(preuve text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  nouvel_espace uuid;
begin
  if auth.uid() is null or public.session_en_cours() is null then
    raise exception 'SESSION_EXPIREE' using errcode = '42501';
  end if;
  if preuve is null or preuve !~ '^[0-9a-f]{64}$' then
    raise exception 'PREUVE_INVALIDE' using errcode = '22023';
  end if;

  insert into public.espaces_personnels (proprietaire_id, empreinte_code)
  values (auth.uid(), extensions.crypt(preuve, extensions.gen_salt('bf', 10)))
  on conflict (proprietaire_id) do nothing
  returning id into nouvel_espace;

  if nouvel_espace is not null then
    insert into public.ouvertures_espace (session_id, espace_id)
    values (public.session_en_cours(), nouvel_espace);
  end if;

  return public.etat_espace();
end;
$$;

-- Vérifie le code et ouvre mon espace pour cette session seulement.
create function public.ouvrir_espace(preuve text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  mon_espace public.espaces_personnels;
  rates int;
begin
  if auth.uid() is null or public.session_en_cours() is null then
    raise exception 'SESSION_EXPIREE' using errcode = '42501';
  end if;
  if preuve is null or preuve !~ '^[0-9a-f]{64}$' then
    raise exception 'PREUVE_INVALIDE' using errcode = '22023';
  end if;

  -- « for update » : des essais simultanés passent un par un, tous comptés.
  select * into mon_espace
  from public.espaces_personnels where proprietaire_id = auth.uid()
  for update;

  -- Pas d'espace, ou blocage en cours : le code n'est même pas regardé.
  if not found or mon_espace.bloque_jusqu_a > clock_timestamp() then
    return public.etat_espace();
  end if;

  if extensions.crypt(preuve, mon_espace.empreinte_code) = mon_espace.empreinte_code then
    update public.espaces_personnels
    set essais_rates = 0, bloque_jusqu_a = null
    where id = mon_espace.id;

    insert into public.ouvertures_espace as o (session_id, espace_id)
    values (public.session_en_cours(), mon_espace.id)
    on conflict (session_id) do update
      set espace_id = excluded.espace_id, derniere_activite = now();

    return public.etat_espace();
  end if;

  -- Un blocage terminé remet le compteur à zéro.
  rates := 1 + case
    when mon_espace.bloque_jusqu_a is null then mon_espace.essais_rates else 0 end;

  update public.espaces_personnels
  set essais_rates = rates,
      bloque_jusqu_a = case
        when rates >= 5 then clock_timestamp() + interval '15 minutes' end
  where id = mon_espace.id;

  if rates >= 5 then
    return jsonb_build_object('etat', 'bloque', 'secondes', 900);
  end if;
  return jsonb_build_object('etat', 'code_faux', 'essais_restants', 5 - rates);
end;
$$;

-- Ferme mon espace pour cette session seulement.
create function public.verrouiller_espace()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.ouvertures_espace
  where session_id = public.session_en_cours();
  return public.etat_espace();
end;
$$;

-- Repousse le verrouillage à 15 minutes. Un espace expiré n'est pas rouvert :
-- seul le code peut le faire.
create function public.signaler_activite()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.ouvertures_espace
  set derniere_activite = now()
  where session_id = public.session_en_cours()
    and public.espace_est_ouvert(espace_id);
  return public.etat_espace();
end;
$$;

revoke all on function
  public.session_en_cours(),
  public.espace_est_ouvert(uuid),
  public.etat_espace(),
  public.creer_espace(text),
  public.ouvrir_espace(text),
  public.verrouiller_espace(),
  public.signaler_activite()
  from public, anon, authenticated, service_role;

-- « session_en_cours » reste interne : seules les autres fonctions s'en servent.
grant execute on function
  public.espace_est_ouvert(uuid),
  public.etat_espace(),
  public.creer_espace(text),
  public.ouvrir_espace(text),
  public.verrouiller_espace(),
  public.signaler_activite()
  to authenticated;

commit;
