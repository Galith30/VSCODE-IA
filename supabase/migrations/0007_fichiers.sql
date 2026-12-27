-- Migration 0007 : les fichiers importés, TXT, Markdown et PDF (stories 2.4 et 2.5).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0006.
--
-- Ce qu'elle fait :
--   1. crée l'espace de stockage privé « documents » : 20 Mo par fichier au
--      maximum, et seulement des PDF, TXT ou Markdown ;
--   2. ajoute à chaque document son format et, s'il y en a un, son fichier ;
--   3. donne les droits : chacun dépose dans son propre dossier. Un fichier se lit
--      seulement si on a le droit de lire son document. Personne ne peut encore
--      remplacer ni supprimer un fichier ;
--   4. complète la lecture d'un document avec son format.
--
-- Les documents déjà ajoutés sont gardés : leur format devient « texte ».
-- La clé secrète ne sert pas.

begin;

-- 1. L'espace de stockage -----------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 20971520,
        array['application/pdf', 'text/plain', 'text/markdown']);

-- 2. Le format et le fichier d'un document ------------------------------------

alter table public.documents
  add column format text not null default 'texte'
    constraint documents_format check (format in ('texte', 'txt', 'md', 'pdf')),
  add column fichier text
    constraint documents_fichier_unique unique,
  -- « dossier de l'auteur / nom au hasard . format ». Un document ne peut donc pas
  -- désigner le fichier d'une autre personne. Un texte collé n'a pas de fichier.
  add constraint documents_fichier check (
    case
      when format = 'texte' then fichier is null
      else fichier is not null
        and fichier ~ ('^' || auteur_id::text || '/[0-9a-f-]{36}\.' || format || '$')
    end
  );

comment on column public.documents.fichier is
  'Le nom du fichier d''origine dans l''espace de stockage « documents ».';

-- 3. Les droits ---------------------------------------------------------------

-- La lecture de la table est déjà donnée par la migration 0006.
grant insert (format, fichier) on table public.documents to authenticated;

-- Supabase a déjà activé la RLS sur storage.objects : sans règle, tout est refusé.
-- Il n'y a de règle ni pour un visiteur, ni pour remplacer, ni pour supprimer.
create policy "Documents : chacun dépose dans son dossier"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'documents'
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}\.(txt|md|pdf)$')
  );

-- La table des documents applique ses propres règles à la personne qui demande :
-- un fichier suit donc les droits de son document. Sans document, personne ne le lit.
create policy "Documents : un fichier se lit avec son document"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'documents'
    and exists (
      select 1 from public.documents d where d.fichier = objects.name
    )
  );

-- 4. La lecture ---------------------------------------------------------------

-- La même fonction que dans la 0006, avec le format en plus. Ses droits sont gardés.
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

commit;
