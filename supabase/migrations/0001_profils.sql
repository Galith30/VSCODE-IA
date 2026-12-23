-- Migration 0001 : les profils (story 1.1).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase.
--
-- Ce qu'elle fait :
--   1. crée la table « profils » : un nom et un rôle par compte ;
--   2. la protège : un utilisateur connecté peut lire, personne ne peut écrire ;
--   3. crée automatiquement le profil de chaque nouveau compte, toujours collaborateur.
--
-- L'e-mail et la date d'inscription ne sont pas dans cette table, car tout
-- utilisateur connecté peut la lire. Ils sont réservés à l'administrateur (story 1.4).

begin;

-- 1. La table -----------------------------------------------------------------

create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 100),
  role text not null default 'collaborateur'
    check (role in ('collaborateur', 'administrateur'))
);

comment on table public.profils is
  'Nom affiché et rôle de chaque compte. Ni e-mail, ni date d''inscription.';

-- 2. Les droits ---------------------------------------------------------------
-- On retire tout, puis on donne seulement le nécessaire. On ne compte pas sur
-- les droits automatiques de Supabase.

alter table public.profils enable row level security;

revoke all on table public.profils from public, anon, authenticated, service_role;
grant select on table public.profils to authenticated;

create policy "Un utilisateur connecté lit les profils"
  on public.profils
  for select
  to authenticated
  using (true);

-- 3. Le profil créé automatiquement -------------------------------------------
-- Le rôle est écrit ici, en dur : un rôle réclamé à l'inscription est ignoré.

create function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profils (id, nom, role)
  values (
    new.id,
    coalesce(
      nullif(
        btrim(left(btrim(regexp_replace(
          coalesce(new.raw_user_meta_data ->> 'nom', ''), '\s+', ' ', 'g'
        )), 100)),
        ''
      ),
      'Utilisateur'
    ),
    'collaborateur'
  );
  return new;
end;
$$;

-- Personne n'appelle cette fonction directement : seule la base s'en sert.
revoke all on function public.creer_profil()
  from public, anon, authenticated, service_role;

create trigger creer_profil_apres_inscription
  after insert on auth.users
  for each row
  execute function public.creer_profil();

commit;
