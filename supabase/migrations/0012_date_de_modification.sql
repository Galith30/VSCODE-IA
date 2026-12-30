-- Migration 0012 : la date de modification dans les listes (demande du sprint 5).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0011.
--
-- Ce qu'elle fait : les trois fonctions qui donnent une liste (la bibliothèque, mes
-- dossiers personnels et la recherche) rendent en plus « modifie_le », la date de la
-- dernière modification. Elle est vide si le document n'a jamais été modifié.
--
-- Rien d'autre ne change : ni les documents, ni les règles d'accès, ni les droits. Ces
-- fonctions s'exécutent toujours avec les droits de la personne : la date d'un dossier
-- personnel se voit seulement là où l'on voit déjà ce dossier.
-- La version actuelle de l'application marche encore après cette migration.
-- La clé secrète ne sert pas.

begin;

-- Les mêmes fonctions que dans les migrations 0010 et 0011, avec « modifie_le » en
-- plus. « create or replace » garde leurs droits.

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
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le,
           d.modifie_le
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
        'modifie_le', p.modifie_le,
        'modifiable',
          p.auteur_id = (select auth.uid()) or (select public.est_administrateur())
      ) order by p.ajoute_le desc, p.id desc), '[]'::jsonb)
      from page p
      join public.profils a on a.id = p.auteur_id
      join public.categories c on c.id = p.categorie_id
    )
  );
$$;

create or replace function public.lister_dossiers_personnels(p_nombre integer default 20)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with miens as (
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le,
           d.modifie_le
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
        'modifie_le', p.modifie_le,
        'modifiable', true
      ) order by p.ajoute_le desc, p.id desc), '[]'::jsonb)
      from page p
      join public.profils a on a.id = p.auteur_id
      join public.categories c on c.id = p.categorie_id
    )
  ) end;
$$;

create or replace function public.chercher_documents(
  p_recherche text,
  p_portee text,
  p_categorie uuid default null,
  p_les_miens boolean default false,
  p_nombre integer default 20
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with demande as materialized (
    -- Un seul des mots suffit pour choisir un passage et pour surligner.
    select mots, replace(mots::text, '&', '|')::tsquery as un_des_mots,
           clock_timestamp() + interval '3 seconds' as jusqu_a
    from plainto_tsquery('pg_catalog.french',
                         public.texte_a_chercher(left(p_recherche, 200))) as mots
  ),
  trouves as (
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le,
           d.modifie_le,
           ts_filter(d.recherche, '{a,b}') @@ q.mots as en_tete
    from public.documents d, demande q
    where d.visibilite = p_portee
      and (p_portee = 'partage' or d.auteur_id = (select auth.uid()))
      and (p_categorie is null or d.categorie_id = p_categorie)
      and (not p_les_miens or d.auteur_id = (select auth.uid()))
      and d.recherche @@ q.mots
  ),
  page as (
    select *, row_number() over (order by en_tete desc, ajoute_le desc, id desc) as rang
    from trouves
    order by rang
    limit least(greatest(p_nombre, 0), 1000)
  ),
  reperes as materialized (
    select t.id,
           case when clock_timestamp() < t.jusqu_a then public.surligner(t.titre, t.un_des_mots) end as titre,
           case when clock_timestamp() < t.jusqu_a then public.surligner((
             select string_agg(m.mot, ', ' order by m.rang)
             from unnest(t.mots_cles) with ordinality as m (mot, rang)
             where to_tsvector('pg_catalog.french', public.texte_a_chercher(m.mot)) @@ t.un_des_mots
           ), t.un_des_mots) end as mots_cles,
           case when clock_timestamp() < t.jusqu_a then public.surligner(
             -- Le mot est seulement dans le titre ou les mots-clés : inutile de tout lire.
             case when ts_filter(t.recherche, '{c}') @@ t.un_des_mots
               then public.extraire_passage(t.texte, t.mots, t.un_des_mots, t.jusqu_a)
               else public.extraire_passage(left(t.texte, 4000), t.mots, t.un_des_mots, t.jusqu_a)
             end, t.un_des_mots) end as extrait
    from (
      select p.id, p.titre, d.mots_cles, d.texte, d.recherche, q.mots, q.un_des_mots,
             q.jusqu_a
      from page p
      cross join demande q
      join public.documents d on d.id = p.id
      order by p.rang
    ) t
  )
  select case
    when p_portee = 'partage'
      or (p_portee = 'personnel' and public.etat_espace() ->> 'etat' = 'ouvert')
    then jsonb_build_object(
      'total_partages',
        (select count(*) from public.documents where visibilite = 'partage'),
      'total', (select count(*) from trouves),
      'documents', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'id', p.id,
          'titre', p.titre,
          'format', p.format,
          'auteur', a.nom,
          'categorie', jsonb_build_object('id', c.id, 'nom', c.nom),
          'visibilite', p.visibilite,
          'ajoute_le', p.ajoute_le,
          'modifie_le', p.modifie_le,
          'modifiable', p.auteur_id = (select auth.uid())
            or (p.visibilite = 'partage' and (select public.est_administrateur())),
          'titre_trouve', r.titre,
          'mots_cles_trouves', r.mots_cles,
          'extrait', r.extrait
        ) order by p.rang), '[]'::jsonb)
        from page p
        join reperes r on r.id = p.id
        join public.profils a on a.id = p.auteur_id
        join public.categories c on c.id = p.categorie_id
      )
    )
  end;
$$;

commit;
