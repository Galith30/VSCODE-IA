-- Migration 0008 : modifier et supprimer ses documents partagés (stories 2.6 et 2.7).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0007.
--
-- Ce qu'elle fait :
--   1. ajoute à chaque document un numéro de version, augmenté par la base quand
--      son texte ou son fichier change ;
--   2. donne à l'auteur, et à lui seul, le droit de modifier et de supprimer ses
--      documents partagés. L'administrateur l'aura avec la story 2.11 ;
--   3. permet à l'auteur d'effacer un de ses fichiers quand aucun document ne
--      l'utilise plus : après une suppression ou un remplacement ;
--   4. dit, avec chaque document lu, si la personne peut le modifier.
--
-- Elle ne change et ne supprime aucun document ni fichier déjà ajouté.
-- La clé secrète ne sert pas.

begin;

-- 1. La version ---------------------------------------------------------------

alter table public.documents
  add column version integer not null default 1;

comment on column public.documents.version is
  'Écrite par la base. Augmente quand le texte ou le fichier change.';

create function public.augmenter_version_document()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;

create trigger documents_version
  before update on public.documents
  for each row
  when (old.texte is distinct from new.texte or old.fichier is distinct from new.fichier)
  execute function public.augmenter_version_document();

-- Seul le déclencheur s'en sert : personne ne l'appelle.
revoke all on function public.augmenter_version_document()
  from public, anon, authenticated, service_role;

-- 2. Modifier et supprimer ----------------------------------------------------

-- Ni l'auteur, ni la date, ni la visibilité, ni la version.
grant update (titre, texte, categorie_id, mots_cles, format, fichier)
  on table public.documents to authenticated;
grant delete on table public.documents to authenticated;

create policy "Un utilisateur connecté modifie ses documents partagés"
  on public.documents
  for update
  to authenticated
  using (auteur_id = (select auth.uid()) and visibilite = 'partage')
  with check (auteur_id = (select auth.uid()) and visibilite = 'partage');

create policy "Un utilisateur connecté supprime ses documents partagés"
  on public.documents
  for delete
  to authenticated
  using (auteur_id = (select auth.uid()) and visibilite = 'partage');

-- 3. Effacer un fichier -------------------------------------------------------

-- « Oui » si ce fichier est dans le dossier de la personne et si aucun document ne
-- l'utilise. « security definer » : la fonction voit tous les documents. Sinon, un
-- document personnel verrouillé (story 2.8) serait invisible, et son fichier
-- semblerait abandonné. Pour le dossier d'une autre personne, elle répond toujours
-- « non » : elle n'apprend rien à personne.
create function public.fichier_a_effacer(p_nom text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(starts_with(p_nom, (select auth.uid())::text || '/'), false)
     and not exists (select 1 from public.documents d where d.fichier = p_nom);
$$;

revoke all on function public.fichier_a_effacer(text)
  from public, anon, authenticated, service_role;
grant execute on function public.fichier_a_effacer(text) to authenticated;

create policy "Documents : l'auteur efface un fichier sans document"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'documents' and public.fichier_a_effacer(name));

-- Pour effacer un fichier, Supabase doit aussi pouvoir le « voir ». Cette règle
-- vaut seulement pendant un effacement : un fichier sans document ne peut toujours
-- être ni lu, ni listé, ni téléchargé par personne.
create policy "Documents : l'auteur voit un fichier pendant son effacement"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'documents'
    and storage.allow_only_operation('storage.object.delete_many')
    and public.fichier_a_effacer(name)
  );

-- 4. La lecture ---------------------------------------------------------------
-- Les mêmes fonctions que dans les migrations 0006 et 0007, avec « modifiable » en
-- plus. Leurs droits sont gardés. L'écran s'en sert pour montrer « Modifier » et
-- « Supprimer » ; ce sont les règles ci-dessus qui protègent.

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
