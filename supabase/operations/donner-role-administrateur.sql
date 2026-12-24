-- Donner le rôle administrateur à UN compte (story 1.4).
-- À lancer dans le SQL Editor de Supabase, après s'être inscrit à l'écran.
--
-- 1. Copiez ce fichier dans le SQL Editor.
-- 2. LÀ-BAS, remplacez A-REMPLACER par l'adresse e-mail du compte.
--    Ne l'écrivez pas dans ce fichier : le dépôt GitHub est public.
-- 3. Lancez. Le résultat affiche le nom et le rôle de l'administrateur.
--
-- Un second lancement pour un autre compte est refusé : il n'y a qu'un
-- administrateur.

do $operation$
declare
  adresse constant text := lower(btrim('A-REMPLACER'));
  compte uuid;
begin
  if adresse = 'a-remplacer' then
    raise exception 'Remplacez d''abord A-REMPLACER par l''adresse e-mail du compte.';
  end if;

  select id into compte from auth.users where lower(email) = adresse;
  if compte is null then
    raise exception 'Aucun compte avec cette adresse. Inscrivez-vous d''abord dans l''application.';
  end if;

  -- Deux lancements en même temps passent l'un après l'autre.
  lock table public.profils in share row exclusive mode;

  if exists (
    select 1 from public.profils where role = 'administrateur' and id <> compte
  ) then
    raise exception 'Refusé : un autre compte est déjà administrateur. Rien n''a changé.';
  end if;

  update public.profils set role = 'administrateur' where id = compte;
end;
$operation$;

select nom as "Nom", role as "Rôle"
from public.profils
where role = 'administrateur';
