-- Migration 0011 : chercher par mots exacts, gérer les documents partagés et les
-- catégories (stories 2.10, 2.11 et 2.12).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0010.
--
-- Ce qu'elle fait :
--   1. prépare la recherche en français : accents, majuscules et pluriels ;
--   2. note qui a modifié un document, et quand ;
--   3. donne à l'administrateur le droit de modifier et de supprimer tout document
--      PARTAGÉ, et d'en remplacer le fichier. Il n'a toujours aucun droit sur les
--      dossiers personnels des autres, ni sur leurs fichiers ;
--   4. lui permet de créer, renommer et supprimer des catégories, sauf « Dossiers
--      clients » ;
--   5. crée la fonction de recherche et celle des catégories, et complète la lecture.
--
-- Les textes, les titres et les fichiers déjà ajoutés ne changent pas : la base ajoute
-- seulement des colonnes. La clé secrète ne sert pas. Aucune extension n'est installée.

begin;

-- 1. Le français --------------------------------------------------------------

-- Minuscules, sans accents. « œ » devient « oe », et les lettres collées des PDF
-- (« ﬁ ») sont séparées.
create function public.sans_accents(p_texte text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(
    replace(replace(lower(normalize(p_texte, NFKD)), 'œ', 'oe'), 'æ', 'ae'),
    '[\u0300-\u036f\u00ad]', '', 'g');
$$;

-- Le texte tel que la recherche le lit : des mots sans accent, séparés par des espaces.
-- PostgreSQL connaît déjà le français (« factures », « facturer » et « facture » se
-- retrouvent), mais il rate des pluriels courants une fois les accents retirés : ils
-- sont réglés ici. Le document et les mots cherchés passent par la même fonction.
create function public.texte_a_chercher(p_texte text)
returns text
language sql
immutable
set search_path = ''
as $$
  select
    regexp_replace(regexp_replace(
    regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
    regexp_replace(regexp_replace(regexp_replace(regexp_replace(
    regexp_replace(
      public.sans_accents(p_texte),
      '[^[:alnum:]]+', ' ', 'g'),
      -- « à » et « a » ne servent pas à chercher.
      '\ma\M', '', 'g'),
      -- « année » avec « an », et non avec le prénom « Anne ».
      '\mannees?\M', 'an', 'g'),
      '\m(trav|b|vitr|cor)aux\M', '\1ail', 'g'),
      '\m(materi|tuy|noy)aux\M', '\1au', 'g'),
      '\myeux\M', 'oeil', 'g'),
      '\m(j|enj|li|mili|vo|chev|nev|av|f)eux\M', '\1eu', 'g'),
      -- « numéros », « menus », « suivis », « agendas », « lois », « essais ».
      '\m([[:alnum:]]{3,}(?:[ouy]|[^a]i|[^e]a)|loi|essai)s\M', '\1', 'g'),
      -- Les mots courts, un par un : « mois » ou « plus » ne sont pas des pluriels.
      '\m(ami|balai|cou|cri|cru|duo|ecu|elu|emoi|etui|fou|lu|nu|pli|pro|quai|roi|ski|tri|vu|zoo)s\M', '\1', 'g'),
      -- « crédits », « forfaits », « loisirs ».
      '\m([[:alnum:]]{2,}i[rt])s\M', '\1', 'g'),
      -- « employée » et « employés ».
      '\m([[:alnum:]]{4,}e)es?\M', '\1', 'g'),
      -- « loyer » avec « loyers », et non avec « loi ».
      '\mloyer\M', 'loyers', 'g');
$$;

-- Les mots d'un document : A pour le titre, B pour les mots-clés, C pour le texte.
-- La liste des mots d'un document ne peut pas dépasser 1 Mo. Un texte énorme fait
-- presque seulement de codes ou de numéros tous différents peut la dépasser : dans ce
-- cas, la recherche en lit seulement le début, pour ne jamais empêcher un ajout.
create function public.mots_du_document(p_titre text, p_mots_cles text[], p_texte text)
returns tsvector
language plpgsql
immutable
set search_path = ''
as $$
declare
  longueur integer;
begin
  foreach longueur in array array[500000, 100000, 0] loop
    begin
      return
        setweight(to_tsvector('pg_catalog.french', public.texte_a_chercher(p_titre)), 'A')
        || setweight(to_tsvector('pg_catalog.french',
             public.texte_a_chercher(array_to_string(p_mots_cles, ' '))), 'B')
        || setweight(to_tsvector('pg_catalog.french',
             public.texte_a_chercher(left(p_texte, longueur))), 'C');
    exception when program_limit_exceeded then
      null;
    end;
  end loop;
  return ''::tsvector;
end;
$$;

-- 2. Les nouvelles colonnes ---------------------------------------------------

alter table public.documents
  -- Calculée par la base. Elle suit les mêmes règles de lecture que le document.
  add column recherche tsvector not null
    generated always as (public.mots_du_document(titre, mots_cles, texte)) stored,
  add column modifie_par uuid
    constraint documents_modifie_par references public.profils (id) on delete set null,
  add column modifie_le timestamptz;

comment on column public.documents.recherche is
  'Les mots du document, pour la recherche. Calculés par la base.';
comment on column public.documents.modifie_par is
  'La dernière personne qui a changé le document. Écrite par la base.';

-- Pas de statistiques, comme pour les autres colonnes (migration 0010, section 0) :
-- elles permettraient d'estimer le nombre de dossiers personnels.
alter table public.documents
  alter column recherche set statistics 0,
  alter column modifie_par set statistics 0,
  alter column modifie_le set statistics 0;

create function public.noter_modification_document()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.modifie_par := auth.uid();
  new.modifie_le := now();
  return new;
end;
$$;

-- Seulement un vrai changement, fait par une personne connectée.
create trigger documents_modification
  before update on public.documents
  for each row
  when (
    auth.uid() is not null
    and (old.titre, old.texte, old.categorie_id, old.mots_cles, old.fichier, old.nom_fichier)
      is distinct from (new.titre, new.texte, new.categorie_id, new.mots_cles, new.fichier, new.nom_fichier)
  )
  execute function public.noter_modification_document();

-- 3. L'administrateur et les documents partagés -------------------------------

-- « Oui » si la personne connectée est administrateur. Elle n'apprend rien sur les autres.
create function public.est_administrateur()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and role = 'administrateur'
  );
$$;

-- Les règles « lire » et « ajouter » de la migration 0010 ne changent pas.
drop policy "Modifier : les siens, et les personnels si son espace est ouvert"
  on public.documents;
drop policy "Supprimer : les siens, et les personnels si son espace est ouvert"
  on public.documents;

create policy "Modifier : les siens ; un partagé aussi par l'administrateur"
  on public.documents
  for update
  to authenticated
  using (
    case visibilite
      when 'partage' then
        auteur_id = (select auth.uid()) or (select public.est_administrateur())
      else auteur_id = (select auth.uid()) and public.espace_est_ouvert(espace_id)
    end
  )
  with check (
    case visibilite
      when 'partage' then
        auteur_id = (select auth.uid()) or (select public.est_administrateur())
      else auteur_id = (select auth.uid()) and public.espace_est_ouvert(espace_id)
    end
  );

create policy "Supprimer : les siens ; un partagé aussi par l'administrateur"
  on public.documents
  for delete
  to authenticated
  using (
    case visibilite
      when 'partage' then
        auteur_id = (select auth.uid()) or (select public.est_administrateur())
      else auteur_id = (select auth.uid()) and public.espace_est_ouvert(espace_id)
    end
  );

-- Un fichier est toujours rangé dans le dossier de l'auteur (migration 0007). Pour
-- remplacer celui d'un document partagé, l'administrateur le dépose donc chez l'auteur.
-- Il peut seulement ajouter un fichier : ni lire, ni écraser ceux qui y sont.
create policy "Documents : l'administrateur dépose chez l'auteur d'un partagé"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'documents'
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(txt|md|pdf)$'
    and (select public.est_administrateur())
    and exists (
      select 1 from public.documents d
      where d.visibilite = 'partage' and d.auteur_id::text = split_part(name, '/', 1)
    )
  );

-- Les fichiers que des documents PARTAGÉS n'utilisent plus. L'administrateur peut
-- effacer ceux-là, et aucun autre : un fichier personnel n'entre jamais dans cette
-- liste. Seules les fonctions ci-dessous la lisent et l'écrivent.
create table public.fichiers_liberes (
  nom text primary key
);

comment on table public.fichiers_liberes is
  'Les fichiers remplacés ou supprimés avec un document partagé. Fermée à tous les rôles.';

alter table public.fichiers_liberes enable row level security;
revoke all on table public.fichiers_liberes
  from public, anon, authenticated, service_role;

create function public.noter_fichier_libere()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.fichiers_liberes (nom) values (old.fichier) on conflict do nothing;
  return null;
end;
$$;

create trigger documents_fichier_remplace
  after update on public.documents
  for each row
  when (old.visibilite = 'partage' and old.fichier is not null
        and old.fichier is distinct from new.fichier)
  execute function public.noter_fichier_libere();

create trigger documents_fichier_supprime
  after delete on public.documents
  for each row
  when (old.visibilite = 'partage' and old.fichier is not null)
  execute function public.noter_fichier_libere();

-- La même fonction que dans la migration 0008, avec l'administrateur en plus. Les deux
-- règles qui s'en servent ne changent pas. Un fichier encore utilisé est toujours refusé.
create or replace function public.fichier_a_effacer(p_nom text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
      coalesce(starts_with(p_nom, (select auth.uid())::text || '/'), false)
      or (
        public.est_administrateur()
        and (
          exists (select 1 from public.fichiers_liberes f where f.nom = p_nom)
          -- Un fichier qu'il vient de déposer, si le document n'a pas pu être modifié.
          or exists (
            select 1 from storage.objects o
            where o.bucket_id = 'documents' and o.name = p_nom
              and o.owner_id = (select auth.uid())::text
          )
        )
      )
    )
    and not exists (select 1 from public.documents d where d.fichier = p_nom);
$$;

-- 4. Les catégories -----------------------------------------------------------

-- « Procedures » et « procédures » sont le même nom que « Procédures ».
create function public.nom_a_comparer(p_nom text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(public.sans_accents(p_nom), '\s+', ' ', 'g'));
$$;

drop index public.categories_nom_unique;
create unique index categories_nom_unique
  on public.categories (public.nom_a_comparer(nom));

-- Le nom seulement : personne n'écrit la marque « réservée ».
grant insert (nom), update (nom) on table public.categories to authenticated;
grant delete on table public.categories to authenticated;

create policy "L'administrateur crée une catégorie"
  on public.categories
  for insert
  to authenticated
  with check (not reservee and (select public.est_administrateur()));

-- « Dossiers clients » est réservée : ces deux règles ne la voient pas.
create policy "L'administrateur renomme une catégorie"
  on public.categories
  for update
  to authenticated
  using (not reservee and (select public.est_administrateur()))
  with check (not reservee and (select public.est_administrateur()));

-- Une catégorie qui contient des documents est déjà protégée par le lien
-- « documents_categorie » (migration 0010).
create policy "L'administrateur supprime une catégorie"
  on public.categories
  for delete
  to authenticated
  using (not reservee and (select public.est_administrateur()));

-- Les catégories et leur nombre de documents partagés. Pour « Dossiers clients », le
-- nombre est toujours vide (INV-12).
create function public.compter_par_categorie()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'nom', c.nom,
    'nombre', case when not c.reservee then (
      select count(*) from public.documents d
      where d.visibilite = 'partage' and d.categorie_id = c.id
    ) end
  )), '[]'::jsonb)
  from public.categories c;
$$;

-- 5. La recherche -------------------------------------------------------------

-- Un texte court, coupé en morceaux : « trouve » dit lesquels surligner.
create function public.surligner(p_texte text, p_un_des_mots tsquery)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'texte', m.bout[1],
    'trouve', to_tsvector('pg_catalog.french', public.texte_a_chercher(m.bout[1]))
              @@ p_un_des_mots
  ) order by m.rang), '[]'::jsonb)
  from regexp_matches(p_texte, '[[:alnum:]\u0300-\u036f\u00ad]+|[^[:alnum:]\u0300-\u036f\u00ad]+', 'g')
         with ordinality as m (bout, rang);
$$;

-- Le passage d'un texte qui contient les mots cherchés, environ 200 caractères. Sans mot
-- trouvé, rend le début. Elle lit seulement le texte qu'on lui donne, et arrête de
-- chercher un meilleur passage après l'heure donnée.
create function public.extraire_passage(
  p_texte text,
  p_mots tsquery,
  p_un_des_mots tsquery,
  p_jusqu_a timestamptz
)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  taille constant integer := 4000;
  -- Une copie déjà dépliée : sans elle, la base relit tout le texte à chaque bloc.
  texte constant text := p_texte || '';
  bloc text;
  choisi text;
  mots tsvector;
  passage text;
begin
  -- D'abord un bloc de 4 000 caractères : le premier qui contient tous les mots, sinon
  -- le premier qui en contient un. Au-delà de 200 000 caractères, on ne cherche plus de
  -- passage (le document est trouvé quand même). Les blocs se chevauchent, pour ne couper aucun mot.
  for debut in 0 .. least(char_length(texte) - 1, 200000) / taille loop
    exit when clock_timestamp() > p_jusqu_a;
    bloc := substr(texte, debut * taille + 1, taille + 200);
    mots := to_tsvector('pg_catalog.french', public.texte_a_chercher(bloc));
    if mots @@ p_mots then
      choisi := bloc;
      exit;
    end if;
    if choisi is null and mots @@ p_un_des_mots then
      choisi := bloc;
    end if;
  end loop;

  -- Puis, dans ce bloc, le passage qui contient le plus de mots différents.
  select btrim(m.morceau[1], E' \n\t') into passage
  from regexp_matches(coalesce(choisi, left(texte, taille)),
                      '\S.{0,199}(?!\S)|\S{200}', 'g') with ordinality as m (morceau, rang)
  order by (
    select count(*) from unnest(tsvector_to_array(
      to_tsvector('pg_catalog.french', public.texte_a_chercher(m.morceau[1])))) as t (mot)
    where to_tsvector('simple', t.mot) @@ p_un_des_mots
  ) desc, m.rang
  limit 1;

  return passage;
end;
$$;

-- La seule fonction de recherche (AD-8). Elle s'exécute avec les droits de la personne :
-- les règles de lecture s'appliquent d'abord, et la portée ne mélange jamais les deux.
--   « partage » : les documents partagés, avec les filtres de la bibliothèque ;
--   « personnel » : mes dossiers. Rend « null » si mon espace n'est pas ouvert.
-- Un document doit contenir tous les mots. Ceux qui les ont dans leur titre ou leurs
-- mots-clés viennent d'abord, puis du plus récent au plus ancien. Dans cet ordre, la
-- base cherche où sont les mots pendant 3 secondes au plus : ensuite, les documents
-- suivants sont donnés sans passage, pour que la réponse arrive toujours.
create function public.chercher_documents(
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

-- 6. La lecture ---------------------------------------------------------------
-- Les mêmes fonctions que dans les migrations 0009 et 0010, avec « modifiable » pour
-- l'administrateur, et « modifié par ». Leurs droits sont gardés.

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
        'modifiable',
          p.auteur_id = (select auth.uid()) or (select public.est_administrateur())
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
    'modifie_par', m.nom,
    'modifie_le', d.modifie_le,
    'modifiable', d.auteur_id = (select auth.uid())
      or (d.visibilite = 'partage' and (select public.est_administrateur()))
  )
  from public.documents d
  join public.profils a on a.id = d.auteur_id
  join public.categories c on c.id = d.categorie_id
  left join public.profils m on m.id = d.modifie_par
  where d.id = p_id;
$$;

-- 7. Les droits sur les fonctions ---------------------------------------------

revoke all on function
  public.sans_accents(text),
  public.texte_a_chercher(text),
  public.mots_du_document(text, text[], text),
  public.noter_modification_document(),
  public.est_administrateur(),
  public.noter_fichier_libere(),
  public.nom_a_comparer(text),
  public.compter_par_categorie(),
  public.surligner(text, tsquery),
  public.extraire_passage(text, tsquery, tsquery, timestamptz),
  public.chercher_documents(text, text, uuid, boolean, integer)
  from public, anon, authenticated, service_role;

-- Les fonctions sur le français servent quand on ajoute un document ou une catégorie,
-- et quand on cherche : elles ne lisent que le texte qu'on leur donne. Les deux
-- déclencheurs, eux, ne s'appellent pas.
grant execute on function
  public.sans_accents(text),
  public.texte_a_chercher(text),
  public.mots_du_document(text, text[], text),
  public.est_administrateur(),
  public.nom_a_comparer(text),
  public.compter_par_categorie(),
  public.surligner(text, tsquery),
  public.extraire_passage(text, tsquery, tsquery, timestamptz),
  public.chercher_documents(text, text, uuid, boolean, integer)
  to authenticated;

commit;
