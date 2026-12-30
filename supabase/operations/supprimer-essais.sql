-- Supprimer les documents et les comptes d'essai (story 2.13).
-- À lancer dans le SQL Editor de Supabase, seulement sur la base de développement.
--
-- 1. Lancez-le tel quel : il MONTRE ce qu'il supprimerait, et ne supprime rien.
-- 2. Lisez la liste. Si elle vous convient, remplacez MONTRER par SUPPRIMER, sur la
--    ligne marquée « ICI », DANS LE SQL EDITOR et non dans ce fichier. Puis relancez.
--    C'est définitif : il n'y a pas de corbeille.
-- 3. Remettez MONTRER aussitôt après, pour ne pas supprimer par erreur un autre jour.
--    Relancé ainsi, le script redonne la liste des fichiers à effacer.
--
-- Le SQL Editor signale une opération « destructive » même avec MONTRER : il lit le
-- texte du script, pas ce qu'il fait.
--
-- Ce qui part : tous les documents, partagés et personnels, sauf les 20 documents de
-- démonstration ; et tous les comptes, sauf les trois gardés, avec leur espace.
-- Ce qui reste : l'administrateur, Léa Moreau et Karim Benali, avec leur mot de passe,
-- leur espace et leur code ; les catégories ; les réglages.
--
-- Les fichiers importés ne peuvent pas être effacés par du SQL. Le script donne leur
-- liste : vous les effacez ensuite dans Storage, espace « documents ».
--
-- Le titre d'un dossier personnel n'est jamais affiché. Les adresses e-mail des comptes
-- le sont, pour les reconnaître : ne copiez pas ce résultat dans Git.

begin;

-- Des tables temporaires, effacées à la fin. Sans les lignes « row level security », le
-- SQL Editor affiche un avertissement.
create temporary table choix (action text not null) on commit drop;
alter table choix enable row level security;
insert into choix values ('MONTRER');  -- ICI : MONTRER ou SUPPRIMER

create temporary table liste (
  rang int not null,
  quoi text not null,
  nom text not null,
  detail text not null default ''
) on commit drop;
alter table liste enable row level security;

do $nettoyage$
declare
  demande text;
  personne text;
  trouves uuid[];
  gardes uuid[] := '{}';
  blocages text[] := '{}';
begin
  select upper(btrim(action)) into demande from choix;
  if demande not in ('MONTRER', 'SUPPRIMER') then
    raise exception 'Rien n''est supprimé. Écrivez MONTRER ou SUPPRIMER.';
  end if;

  -- Personne n'ajoute ni ne change un document pendant la suppression.
  if demande = 'SUPPRIMER' then
    lock table public.profils, public.documents in share row exclusive mode;
  end if;

  -- Les trois comptes gardés. S'il en manque un, ou s'il y en a deux du même nom, la
  -- suppression est refusée.
  foreach personne in array array['Administrateur', 'Léa Moreau', 'Karim Benali'] loop
    select array_agg(p.id) into trouves
    from public.profils p
    where case when personne = 'Administrateur' then p.role = 'administrateur'
          else p.role = 'collaborateur'
               and public.nom_a_comparer(p.nom) = public.nom_a_comparer(personne) end;
    gardes := gardes || coalesce(trouves, '{}');
    if trouves is null then
      blocages := blocages || format('Compte introuvable : %s. Créez-le d''abord dans l''application.', personne);
    elsif cardinality(trouves) > 1 then
      blocages := blocages || format('Il y a %s comptes « %s » : gardez-en un seul.', cardinality(trouves), personne);
    end if;
  end loop;

  if demande = 'SUPPRIMER' and cardinality(blocages) > 0 then
    raise exception 'Rien n''est supprimé. %', array_to_string(blocages, ' ');
  end if;

  create temporary table a_supprimer on commit drop as
  select d.id from public.documents d
  where d.id not in (
    select ('dec0de00-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid
    from generate_series(1, 20) as n
  );
  alter table a_supprimer enable row level security;

  -- La liste, préparée avant toute suppression.
  insert into liste (rang, quoi, nom, detail)
  select 2, 'À corriger avant de supprimer', b, '' from unnest(blocages) as b;

  insert into liste (rang, quoi, nom, detail)
  select 3, case d.visibilite when 'partage' then 'Document partagé' else 'Dossier personnel' end,
         case d.visibilite when 'partage' then d.titre else '(titre masqué)' end,
         format('%s, ajouté le %s', p.nom, to_char(d.ajoute_le at time zone 'Europe/Paris', 'DD/MM/YYYY'))
  from public.documents d
  join a_supprimer s on s.id = d.id
  join public.profils p on p.id = d.auteur_id;

  insert into liste (rang, quoi, nom, detail)
  select 4, 'Compte', coalesce(p.nom, '(sans profil)'), coalesce(u.email, '')
  from auth.users u
  left join public.profils p on p.id = u.id
  where u.id <> all (gardes);

  insert into liste (rang, quoi, nom, detail)
  select 5, 'Fichier à effacer dans Storage', o.name, 'Espace « documents »'
  from storage.objects o
  where o.bucket_id = 'documents'
    and not exists (
      select 1 from public.documents d
      where d.fichier = o.name and d.id not in (select id from a_supprimer)
    );

  insert into liste (rang, quoi, nom, detail)
  select 6, 'Compte GARDÉ', p.nom, p.role from public.profils p where p.id = any (gardes);

  insert into liste (rang, quoi, nom, detail)
  select 1,
         case demande when 'MONTRER' then 'RIEN N''EST SUPPRIMÉ' else 'SUPPRIMÉ' end,
         format('%s documents et %s comptes',
                count(*) filter (where l.rang = 3), count(*) filter (where l.rang = 4)),
         case demande when 'MONTRER' then 'Voici ce qui serait supprimé'
              else 'Remettez MONTRER, puis effacez dans Storage les fichiers de la liste' end
  from liste l;

  -- La suppression. Les documents d'abord : la base refuse de supprimer un compte qui
  -- en a encore. Le profil et l'espace d'un compte partent avec lui.
  if demande = 'SUPPRIMER' then
    delete from public.documents d using a_supprimer s where d.id = s.id;
    delete from auth.users u where u.id <> all (gardes);

    if (select count(*) from public.profils) <> 3
       or (select count(*) from public.profils where role = 'administrateur') <> 1 then
      raise exception 'Rien n''est supprimé. Les trois comptes gardés ne sont pas tous là.';
    end if;
  end if;
end;
$nettoyage$;

select quoi as "Quoi", nom as "Nom", detail as "Détail"
from liste
order by rang, quoi, nom;

commit;
