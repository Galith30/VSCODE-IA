-- Migration 0010 : les dossiers clients personnels (stories 2.8 et 2.9).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0009.
--
-- Ce qu'elle fait :
--   1. ajoute la visibilité « personnel ». Un document personnel est relié à
--      l'espace de son auteur, et toujours classé dans « Dossiers clients » ;
--   2. interdit de changer la visibilité d'un document, dans les deux sens ;
--   3. remplace les quatre règles d'accès des documents : un document personnel se
--      lit, s'ajoute, se modifie et se supprime seulement par son auteur, et
--      seulement quand son espace est ouvert. L'administrateur n'a aucun droit de plus ;
--   4. crée deux fonctions : la liste de mes dossiers, et « à moi, mais verrouillé ».
--
-- Les fichiers n'ont besoin d'aucune nouvelle règle : depuis la migration 0007, un
-- fichier se lit seulement si on a le droit de lire son document.
-- Pour les documents partagés, rien ne change. Aucun document n'est modifié : seule
-- la colonne calculée « reservee » est recréée, avec les mêmes valeurs.
-- La clé secrète ne sert pas.

begin;

-- 0. Un nombre de dossiers impossible à deviner -------------------------------

-- PostgreSQL garde des statistiques sur le contenu des colonnes, et l'API de Supabase
-- sait rendre une estimation du nombre de lignes. Un collègue pourrait ainsi estimer
-- combien de dossiers l'équipe, ou une personne, a rangés. On les efface donc, puis on
-- les arrête (« set statistics 0 », section 3).
--
-- PostgreSQL les efface quand on redonne son type à une colonne, même identique. Il le
-- refuse tant qu'une règle ou une colonne calculée s'en sert : on retire les quatre
-- règles (recréées en section 3), et « reservee », recréée aussitôt à l'identique.
drop policy "Un utilisateur connecté lit les documents partagés" on public.documents;
drop policy "Un utilisateur connecté ajoute ses documents partagés" on public.documents;
drop policy "Un utilisateur connecté modifie ses documents partagés" on public.documents;
drop policy "Un utilisateur connecté supprime ses documents partagés" on public.documents;

alter table public.documents drop column reservee;
alter table public.documents
  alter column visibilite type text,
  alter column auteur_id type uuid;
alter table public.documents
  -- Calculée par la base : personnel = catégorie réservée, partagé = jamais (INV-31).
  add column reservee boolean not null
    generated always as (visibilite = 'personnel') stored,
  add constraint documents_categorie foreign key (categorie_id, reservee)
    references public.categories (id, reservee);

-- 1. La visibilité et l'espace ------------------------------------------------

-- Permet aux documents de vérifier à qui est l'espace.
alter table public.espaces_personnels
  add constraint espaces_personnels_id_proprietaire unique (id, proprietaire_id);

alter table public.documents
  add column espace_id uuid,
  drop constraint documents_visibilite,
  add constraint documents_visibilite check (visibilite in ('partage', 'personnel')),
  -- Un document personnel a toujours un espace, un document partagé jamais.
  add constraint documents_espace_present
    check ((visibilite = 'personnel') = (espace_id is not null)),
  -- Et cet espace est celui de l'auteur, même si une règle d'accès était oubliée.
  add constraint documents_espace foreign key (espace_id, auteur_id)
    references public.espaces_personnels (id, proprietaire_id);

create index documents_par_espace on public.documents (espace_id, ajoute_le desc, id desc)
  where espace_id is not null;

comment on table public.documents is
  'Les documents partagés et personnels. L''auteur, la date et l''espace sont écrits par la base.';
comment on column public.documents.espace_id is
  'L''espace d''un document personnel. Vide pour un document partagé.';

-- À l'ajout d'un document personnel, la base trouve elle-même l'espace de l'auteur
-- et la catégorie réservée. « security definer » : la table des espaces est fermée à
-- tous. Sans espace, « espace_id » reste vide, et l'ajout est refusé plus bas.
create function public.ranger_document_personnel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.espace_id := (
    select e.id from public.espaces_personnels e where e.proprietaire_id = new.auteur_id
  );
  -- Une autre catégorie demandée n'est pas remplacée : elle est refusée (INV-31).
  new.categorie_id := coalesce(
    new.categorie_id, (select c.id from public.categories c where c.reservee));
  return new;
end;
$$;

create trigger documents_ranger_personnel
  before insert on public.documents
  for each row
  when (new.visibilite = 'personnel')
  execute function public.ranger_document_personnel();

-- 2. Une visibilité définitive ------------------------------------------------

-- Un utilisateur n'a déjà pas le droit d'écrire ces colonnes. Ce déclencheur vaut
-- pour tout le monde, même depuis le SQL Editor (INV-4).
create function public.refuser_changement_visibilite()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'VISIBILITE_DEFINITIVE' using errcode = '23514';
end;
$$;

create trigger documents_visibilite_definitive
  before update on public.documents
  for each row
  when (old.visibilite is distinct from new.visibilite
        or old.espace_id is distinct from new.espace_id)
  execute function public.refuser_changement_visibilite();

-- Seuls les déclencheurs s'en servent : personne ne les appelle.
revoke all on function
  public.ranger_document_personnel(),
  public.refuser_changement_visibilite()
  from public, anon, authenticated, service_role;

-- 3. Les règles d'accès -------------------------------------------------------

-- Choisir la visibilité à l'ajout seulement. Ni l'espace, ni l'auteur.
grant insert (visibilite) on table public.documents to authenticated;

-- « espace_est_ouvert » (migration 0003) vérifie trois choses : l'espace est à cette
-- personne, elle l'a ouvert dans cette session, il y a moins de 15 minutes.

create policy "Lire : les partagés, et les siens si son espace est ouvert"
  on public.documents
  for select
  to authenticated
  using (
    visibilite = 'partage'
    or (auteur_id = (select auth.uid()) and public.espace_est_ouvert(espace_id))
  );

create policy "Ajouter : à son nom, et en personnel si son espace est ouvert"
  on public.documents
  for insert
  to authenticated
  with check (
    auteur_id = (select auth.uid())
    and (visibilite = 'partage' or public.espace_est_ouvert(espace_id))
  );

create policy "Modifier : les siens, et les personnels si son espace est ouvert"
  on public.documents
  for update
  to authenticated
  using (
    auteur_id = (select auth.uid())
    and (visibilite = 'partage' or public.espace_est_ouvert(espace_id))
  )
  with check (
    auteur_id = (select auth.uid())
    and (visibilite = 'partage' or public.espace_est_ouvert(espace_id))
  );

create policy "Supprimer : les siens, et les personnels si son espace est ouvert"
  on public.documents
  for delete
  to authenticated
  using (
    auteur_id = (select auth.uid())
    and (visibilite = 'partage' or public.espace_est_ouvert(espace_id))
  );

-- Plus de statistiques à l'avenir (voir la section 0). L'estimation de l'API ne dépend
-- plus alors que de la taille de la table entière, de très loin : une ligne annoncée
-- pour environ 150 documents, partagés et personnels ensemble, jamais par personne.
do $$
declare
  colonne name;
begin
  for colonne in
    select attname from pg_catalog.pg_attribute
    where attrelid = 'public.documents'::regclass and attnum > 0 and not attisdropped
  loop
    execute format('alter table public.documents alter column %I set statistics 0', colonne);
  end loop;
end;
$$;

-- 4. La lecture ---------------------------------------------------------------

-- Mes dossiers personnels, du plus récent au plus ancien, sans leur texte. Rend
-- « null » si mon espace n'est pas ouvert : jamais « 0 », qui serait faux. Elle
-- s'exécute avec les droits de la personne : les règles ci-dessus s'appliquent.
-- « lister_documents » ne change pas : elle ne rend et ne compte que les partagés.
create function public.lister_dossiers_personnels(p_nombre integer default 20)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with miens as (
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le
    from public.documents d
    where d.visibilite = 'personnel' and d.auteur_id = (select auth.uid())
  ),
  page as (
    select * from miens
    order by ajoute_le desc, id desc
    limit least(greatest(p_nombre, 0), 1000)
  )
  select case when public.etat_espace() ->> 'etat' = 'ouvert' then jsonb_build_object(
    'total', (select count(*) from miens),
    'documents', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id,
        'titre', p.titre,
        'format', p.format,
        'auteur', a.nom,
        'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
        'visibilite', p.visibilite,
        'ajoute_le', p.ajoute_le,
        'modifiable', true
      ) order by p.ajoute_le desc, p.id desc), '[]'::jsonb)
      from page p
      join public.profils a on a.id = p.auteur_id
      join public.categories c on c.id = p.categorie_id
    )
  ) end;
$$;

-- « Oui » si ce document est à la personne qui demande, mais que son espace est
-- verrouillé : l'écran demande alors le code (AD-3). « security definer » : la règle
-- de lecture cache ce document, même à son auteur. Pour le document d'une autre
-- personne, administrateur compris, la réponse est « non », comme pour un document
-- absent. Elle ne donne ni titre, ni nombre.
create function public.document_verrouille(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.documents d
    where d.id = p_id
      and d.visibilite = 'personnel'
      and d.auteur_id = (select auth.uid())
      and not public.espace_est_ouvert(d.espace_id)
  );
$$;

revoke all on function
  public.lister_dossiers_personnels(integer),
  public.document_verrouille(uuid)
  from public, anon, authenticated, service_role;
grant execute on function
  public.lister_dossiers_personnels(integer),
  public.document_verrouille(uuid)
  to authenticated;

commit;
