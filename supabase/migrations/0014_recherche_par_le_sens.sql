-- Migration 0014 : chercher par le sens, et retrouver les documents à préparer
-- (stories 4.3 et 4.4).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase, après la 0013.
--
-- Ce qu'elle fait :
--   1. ajoute « recherche » aux usages de l'IA, pour compter les recherches du jour ;
--   2. crée une fonction pour le serveur : réserver le coût d'une recherche ;
--   3. crée « statut_affiche » : le statut tel que l'écran le montre ;
--   4. crée « trouver_documents » : la recherche par le sens, et le filtre par statut.
--
-- Elle ne change AUCUN document, aucun passage, aucune règle d'accès et aucune fonction
-- existante. L'application actuelle marche encore après cette migration.
--
-- LES DROITS : « trouver_documents » s'exécute avec les droits de la personne. Les règles
-- de lecture des migrations 0010 et 0013 s'appliquent avant toute comparaison : le dossier
-- personnel d'une autre personne n'est jamais comparé, ni compté. La clé secrète reçoit une
-- sixième fonction, la réserve d'une recherche, et aucun droit sur une table.

begin;

-- 1. Compter les recherches ---------------------------------------------------

-- « recherche » : une recherche par le sens. Son coût est dans une ligne « appel », comme
-- pour une préparation : les limites de la migration 0013 la comptent donc déjà.
alter table public.usages_ia
  drop constraint usages_ia_nature_check,
  add constraint usages_ia_nature_check
    check (nature in ('preparation', 'appel', 'recherche'));

-- 2. Réserver une recherche ---------------------------------------------------

-- À appeler avant d'envoyer les mots cherchés à Gemini. Rend :
--   « reserve » et le numéro de l'appel : l'envoi peut partir. « solder_appel_ia » le solde ;
--   « limite » : cette personne a fait p_limite recherches aujourd'hui, le plafond commun
--      est atteint, ou les demandes du jour de Google sont épuisées ;
--   « occupe » : la minute de Google est pleine. Une recherche n'attend pas ;
--   « verrouille » : recherche dans l'espace personnel, et il n'est pas ouvert.
-- Un refus ne compte pas.
create function public.reserver_recherche_ia(
  p_personne uuid,
  p_session uuid,
  p_personnel boolean,
  p_limite integer,
  p_tokens integer,
  p_cout numeric,
  p_plafond numeric,
  p_demandes_par_minute integer,
  p_tokens_par_minute integer,
  p_demandes_par_jour integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  jour constant timestamptz := date_trunc('day', clock_timestamp(), 'Europe/Paris');
  minute record;
  appel uuid;
begin
  if p_personnel is null or not coalesce(
    p_tokens between 1 and p_tokens_par_minute and p_cout >= 0 and p_plafond >= 0
    and p_limite >= 0 and p_demandes_par_minute >= 0 and p_demandes_par_jour >= 0, false)
  then
    raise exception 'RESERVE_INVALIDE' using errcode = '22023';
  end if;

  -- D'abord son tour, puis l'espace : il a pu se verrouiller pendant l'attente.
  perform public.attendre_son_tour_ia();
  if p_personnel and not exists (
    select 1 from public.espaces_personnels e
    where e.proprietaire_id = p_personne
      and public.espace_ouvert_pour(e.id, p_personne, p_session)
  ) then
    return jsonb_build_object('etat', 'verrouille');
  end if;

  if (
      select count(*) from public.usages_ia
      where nature = 'recherche' and personne_id = p_personne and cree_le >= jour
    ) >= p_limite
    or p_cout + (
      select coalesce(sum(cout), 0) from public.usages_ia where cree_le >= jour
    ) > p_plafond
    or 1 + (
      select coalesce(sum(demandes), 0) from public.usages_ia
      where cree_le >= date_trunc('day', clock_timestamp(), 'America/Los_Angeles')
    ) > p_demandes_par_jour
  then
    return jsonb_build_object('etat', 'limite');
  end if;

  select coalesce(sum(demandes), 0) as demandes, coalesce(sum(tokens), 0) as tokens
  into minute
  from public.usages_ia
  where nature = 'appel' and cree_le > clock_timestamp() - interval '60 seconds';
  if minute.demandes + 1 > p_demandes_par_minute
    or minute.tokens + p_tokens > p_tokens_par_minute
  then
    return jsonb_build_object('etat', 'occupe');
  end if;

  insert into public.usages_ia (personne_id, nature, resultat, termine_le)
  values (p_personne, 'recherche', 'reussi', clock_timestamp());
  insert into public.usages_ia (personne_id, nature, demandes, tokens, cout)
  values (p_personne, 'appel', 1, p_tokens, p_cout)
  returning id into appel;
  return jsonb_build_object('etat', 'reserve', 'appel', appel);
end;
$$;

-- 3. Le statut affiché --------------------------------------------------------

-- La base garde un statut vide pour un document jamais préparé : l'écran dit « À préparer ».
-- Sans nouvelle depuis 2 minutes, une préparation est arrêtée, comme dans « lire_statuts ».
create function public.statut_affiche(p_statut text, p_signale_le timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_statut is null then 'a_preparer'
    when p_statut = 'en_preparation'
      and p_signale_le < clock_timestamp() - interval '2 minutes' then 'erreur'
    else p_statut
  end;
$$;

-- 4. Trouver des documents ----------------------------------------------------

-- La recherche par le sens et le filtre par statut. Mêmes portées, mêmes filtres et même
-- réponse que « chercher_documents » (migration 0012), qui reste la recherche de secours.
--   p_vecteur : les mots cherchés, transformés en nombres par Gemini. Vide : mots exacts.
--   p_seuil : la ressemblance minimum, de -1 à 1. En dessous, un document n'est pas rendu.
--   p_statut : un statut affiché ; vide, tous.
-- D'abord les documents proches, du plus ressemblant au moins ressemblant : celui de leur
-- meilleur passage compte. Puis ceux qui contiennent tous les mots, dans l'ordre habituel.
-- Sans mot ni vecteur : tous les documents de la portée, du plus récent au plus ancien.
create function public.trouver_documents(
  p_portee text,
  p_recherche text default '',
  p_vecteur extensions.vector default null,
  p_seuil double precision default 1,
  p_categorie uuid default null,
  p_les_miens boolean default false,
  p_statut text default null,
  p_nombre integer default 20
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with demande as materialized (
    select mots, replace(mots::text, '&', '|')::tsquery as un_des_mots,
           clock_timestamp() + interval '3 seconds' as jusqu_a
    from plainto_tsquery('pg_catalog.french',
                         public.texte_a_chercher(left(p_recherche, 200))) as mots
  ),
  -- Les règles de lecture s'appliquent ici, puis encore sur chaque passage.
  visibles as materialized (
    select d.id, d.titre, d.format, d.auteur_id, d.categorie_id, d.visibilite, d.ajoute_le,
           d.modifie_le,
           d.recherche @@ q.mots as exact,
           ts_filter(d.recherche, '{a,b}') @@ q.mots as en_tete
    from public.documents d, demande q
    where d.visibilite = p_portee
      and (p_portee = 'partage' or d.auteur_id = (select auth.uid()))
      and (p_categorie is null or d.categorie_id = p_categorie)
      and (not p_les_miens or d.auteur_id = (select auth.uid()))
      and (p_statut is null or public.statut_affiche(d.statut, d.signale_le) = p_statut)
  ),
  proches as materialized (
    select distinct on (c.document_id) c.document_id, c.rang, c.ressemblance
    from (
      select p.document_id, p.rang,
             1 - (p.vecteur operator(extensions.<=>) p_vecteur) as ressemblance
      from public.passages p
      where p_vecteur is not null and p.document_id in (select v.id from visibles v)
    ) c
    -- Un vecteur vide de sens donne « NaN », que la base place au-dessus de tout.
    where c.ressemblance >= p_seuil and c.ressemblance <> 'NaN'
    order by c.document_id, c.ressemblance desc, c.rang
  ),
  trouves as (
    select v.*, c.rang as passage, c.ressemblance
    from visibles v
    left join proches c on c.document_id = v.id
    where c.document_id is not null or v.exact
      or (p_vecteur is null and btrim(p_recherche) = '')
  ),
  page as (
    select *, row_number() over (
      order by ressemblance desc nulls last, en_tete desc, ajoute_le desc, id desc) as rang
    from trouves
    order by rang
    limit least(greatest(p_nombre, 0), 1000)
  ),
  -- Où sont les mots. Pour un document proche, l'extrait vient de son meilleur passage.
  reperes as materialized (
    select t.id,
           case when clock_timestamp() < t.jusqu_a then public.surligner(t.titre, t.un_des_mots) end as titre,
           case when clock_timestamp() < t.jusqu_a then public.surligner((
             select string_agg(m.mot, ', ' order by m.rang)
             from unnest(t.mots_cles) with ordinality as m (mot, rang)
             where to_tsvector('pg_catalog.french', public.texte_a_chercher(m.mot)) @@ t.un_des_mots
           ), t.un_des_mots) end as mots_cles,
           case when clock_timestamp() < t.jusqu_a then public.surligner(
             public.extraire_passage(
               coalesce(
                 (select p.texte from public.passages p
                  where p.document_id = t.id and p.rang = t.passage),
                 case when ts_filter(t.recherche, '{c}') @@ t.un_des_mots
                   then t.texte else left(t.texte, 4000) end),
               t.mots, t.un_des_mots, t.jusqu_a),
             t.un_des_mots) end as extrait
    from (
      select p.id, p.titre, p.passage, d.mots_cles, d.texte, d.recherche, q.mots,
             q.un_des_mots, q.jusqu_a
      from page p
      cross join demande q
      join public.documents d on d.id = p.id
      where btrim(p_recherche) <> ''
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
        left join reperes r on r.id = p.id
        join public.profils a on a.id = p.auteur_id
        join public.categories c on c.id = p.categorie_id
      )
    )
  end;
$$;

-- 5. Les droits sur les fonctions ---------------------------------------------

revoke all on function
  public.reserver_recherche_ia(uuid, uuid, boolean, integer, integer, numeric, numeric, integer, integer, integer),
  public.statut_affiche(text, timestamptz),
  public.trouver_documents(text, text, extensions.vector, double precision, uuid, boolean, text, integer)
  from public, anon, authenticated, service_role;

-- « statut_affiche » : la personne connectée en a besoin pour appeler « trouver_documents ».
grant execute on function
  public.statut_affiche(text, timestamptz),
  public.trouver_documents(text, text, extensions.vector, double precision, uuid, boolean, text, integer)
  to authenticated;

grant execute on function
  public.reserver_recherche_ia(uuid, uuid, boolean, integer, integer, numeric, numeric, integer, integer, integer)
  to service_role;

commit;
