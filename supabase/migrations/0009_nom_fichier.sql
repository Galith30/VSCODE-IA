-- Migration 0009 : le nom d'origine des fichiers et le format dans la liste
-- (retours d'essais du sprint 4).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0008.
--
-- Ce qu'elle fait :
--   1. ajoute à chaque document le nom d'origine de son fichier, par exemple
--      « Congés et absences.txt » ;
--   2. permet de l'écrire en ajoutant un document, ou en modifiant le sien ;
--   3. rend le format avec la liste, et le nom du fichier avec un document lu.
--
-- Les règles d'accès ne changent pas : qui lit un document peut télécharger son
-- fichier, et seul l'auteur modifie ou supprime.
-- Elle ne change aucun document déjà ajouté : leur nom de fichier reste vide, et
-- l'application utilise alors leur titre.
-- La clé secrète ne sert pas.

begin;

-- 1. Le nom d'origine ---------------------------------------------------------

alter table public.documents
  add column nom_fichier text
    constraint documents_nom_fichier check (
      -- Le nom se termine comme le format : un PDF ne peut pas s'appeler « x.exe ».
      nom_fichier is null
      or (
        format <> 'texte'
        and char_length(nom_fichier) <= 255
        and nom_fichier !~ '[[:cntrl:]/\\]'
        and nom_fichier ~* (
          '\.' || case format when 'md' then '(md|markdown)' else format end || '$'
        )
      )
    );

comment on column public.documents.nom_fichier is
  'Le nom du fichier choisi par l''auteur, montré et rendu au téléchargement. Vide pour un texte collé et pour les fichiers ajoutés avant la migration 0009.';

-- 2. Les droits ---------------------------------------------------------------

-- Les règles des migrations 0006 et 0008 s'appliquent aussi à cette colonne :
-- chacun écrit seulement dans ses propres documents partagés.
grant insert (nom_fichier), update (nom_fichier)
  on table public.documents to authenticated;

-- 3. La lecture ---------------------------------------------------------------
-- Les mêmes fonctions que dans la migration 0008. La liste rend en plus « format »,
-- et un document lu rend en plus « nom_fichier ». Leurs droits sont gardés.

create or replace function public.lister_documents(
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
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le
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
        'format', p.format,
        'auteur', a.nom,
        'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
        'visibilite', p.visibilite,
        'ajoute_le', p.ajoute_le,
        'modifiable', p.auteur_id = (select auth.uid())
      ) order by p.ajoute_le desc, p.id desc), '[]'::jsonb)
      from page p
      join public.profils a on a.id = p.auteur_id
      join public.categories c on c.id = p.categorie_id
    )
  );
$$;

create or replace function public.lire_document(p_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', d.id,
    'titre', d.titre,
    'texte', d.texte,
    'format', d.format,
    'nom_fichier', d.nom_fichier,
    'auteur', a.nom,
    'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
    'mots_cles', to_jsonb(d.mots_cles),
    'visibilite', d.visibilite,
    'ajoute_le', d.ajoute_le,
    'modifiable', d.auteur_id = (select auth.uid())
  )
  from public.documents d
  join public.profils a on a.id = d.auteur_id
  join public.categories c on c.id = d.categorie_id
  where d.id = p_id;
$$;

commit;
