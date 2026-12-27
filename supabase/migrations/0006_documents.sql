-- Migration 0006 : les catégories et les documents partagés (stories 2.1 à 2.3).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase.
--
-- Ce qu'elle fait :
--   1. crée la table « categories », avec les quatre catégories de départ et
--      « Dossiers clients », réservée aux futurs documents personnels ;
--   2. crée la table « documents » : un texte partagé, son auteur et sa date ;
--   3. donne les droits : un utilisateur connecté lit les documents partagés et
--      ajoute les siens. Personne ne peut encore les modifier ni les supprimer ;
--   4. crée deux fonctions de lecture : la liste filtrée et un document complet.
--
-- La clé secrète ne sert pas. Tout document personnel est refusé pour l'instant :
-- ils arriveront avec la story 2.8, en même temps que leurs protections.

begin;

-- 1. Les catégories -----------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (nom ~ '\S' and char_length(nom) <= 50),
  reservee boolean not null default false,
  -- Permet aux documents de vérifier la marque « réservée » avec la catégorie.
  constraint categories_id_reservee unique (id, reservee)
);

create unique index categories_nom_unique on public.categories (lower(nom));

comment on table public.categories is
  '« reservee » marque « Dossiers clients », interdite aux documents partagés.';

insert into public.categories (nom, reservee)
values
  ('Procédures', false),
  ('Facturation', false),
  ('Ressources humaines', false),
  ('Comptes rendus', false),
  ('Dossiers clients', true);

-- 2. Les documents ------------------------------------------------------------

-- 5 mots-clés au maximum, de 1 à 30 caractères, dans une liste simple.
create function public.mots_cles_valides(mots text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select cardinality(mots) <= 5
     and coalesce(array_ndims(mots), 1) = 1
     and not exists (
       select 1 from unnest(mots) as m (mot)
       where m.mot is null or m.mot !~ '\S' or char_length(m.mot) > 30
     );
$$;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  -- Sans « on delete » : un compte qui a des documents ne peut pas être supprimé,
  -- pour que des documents partagés ne disparaissent jamais sans prévenir.
  auteur_id uuid not null default auth.uid()
    constraint documents_auteur references public.profils (id),
  titre text not null check (titre ~ '\S' and char_length(titre) <= 150),
  texte text not null check (texte ~ '\S' and char_length(texte) <= 500000),
  categorie_id uuid not null,
  mots_cles text[] not null default '{}'
    constraint documents_mots_cles check (public.mots_cles_valides(mots_cles)),
  -- La story 2.8 ajoutera « personnel », avec ses règles de lecture.
  visibilite text not null default 'partage'
    constraint documents_visibilite check (visibilite in ('partage')),
  ajoute_le timestamptz not null default now(),
  -- Calculée par la base : personnel = catégorie réservée, partagé = jamais (INV-31).
  reservee boolean not null generated always as (visibilite = 'personnel') stored,
  constraint documents_categorie foreign key (categorie_id, reservee)
    references public.categories (id, reservee)
);

create index documents_plus_recents on public.documents (ajoute_le desc, id desc);

comment on table public.documents is
  'Les textes partagés. L''auteur et la date sont écrits par la base.';

-- 3. Les droits ---------------------------------------------------------------
-- On retire tout, puis on donne seulement le nécessaire. On ne compte pas sur
-- les droits automatiques de Supabase.

alter table public.categories enable row level security;
alter table public.documents enable row level security;

revoke all on table public.categories, public.documents
  from public, anon, authenticated, service_role;

grant select on table public.categories, public.documents to authenticated;
-- Ni l'auteur, ni la date, ni la visibilité : la base les écrit elle-même.
grant insert (titre, texte, categorie_id, mots_cles)
  on table public.documents to authenticated;

create policy "Un utilisateur connecté lit les catégories"
  on public.categories
  for select
  to authenticated
  using (true);

create policy "Un utilisateur connecté lit les documents partagés"
  on public.documents
  for select
  to authenticated
  using (visibilite = 'partage');

create policy "Un utilisateur connecté ajoute ses documents partagés"
  on public.documents
  for insert
  to authenticated
  with check (auteur_id = (select auth.uid()) and visibilite = 'partage');

-- 4. La lecture ---------------------------------------------------------------
-- Ces fonctions s'exécutent avec les droits de la personne qui les appelle : les
-- règles ci-dessus s'appliquent. La recherche (story 2.10) complétera la liste.

-- Les documents du plus récent au plus ancien, sans leur texte. « total » compte
-- ceux du filtre, « total_partages » tous les documents partagés.
create function public.lister_documents(
  p_categorie uuid default null,
  p_les_miens boolean default false,
  p_nombre integer default 20
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with filtres as (
    select d.id, d.titre, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le
    from public.documents d
    where d.visibilite = 'partage'
      and (p_categorie is null or d.categorie_id = p_categorie)
      and (not p_les_miens or d.auteur_id = (select auth.uid()))
  ),
  page as (
    select * from filtres
    order by ajoute_le desc, id desc
    limit least(greatest(p_nombre, 0), 1000)
  )
  select jsonb_build_object(
    'total_partages',
      (select count(*) from public.documents where visibilite = 'partage'),
    'total', (select count(*) from filtres),
    'documents', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id,
        'titre', p.titre,
        'auteur', a.nom,
        'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
        'visibilite', p.visibilite,
        'ajoute_le', p.ajoute_le
      ) order by p.ajoute_le desc, p.id desc), '[]'::jsonb)
      from page p
      join public.profils a on a.id = p.auteur_id
      join public.categories c on c.id = p.categorie_id
    )
  );
$$;

-- Un document complet. Rend « null » s'il est absent ou interdit, sans distinction.
create function public.lire_document(p_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', d.id,
    'titre', d.titre,
    'texte', d.texte,
    'auteur', a.nom,
    'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
    'mots_cles', to_jsonb(d.mots_cles),
    'visibilite', d.visibilite,
    'ajoute_le', d.ajoute_le
  )
  from public.documents d
  join public.profils a on a.id = d.auteur_id
  join public.categories c on c.id = d.categorie_id
  where d.id = p_id;
$$;

revoke all on function
  public.mots_cles_valides(text[]),
  public.lister_documents(uuid, boolean, integer),
  public.lire_document(uuid)
  from public, anon, authenticated, service_role;
grant execute on function
  public.mots_cles_valides(text[]),
  public.lister_documents(uuid, boolean, integer),
  public.lire_document(uuid)
  to authenticated;

commit;
