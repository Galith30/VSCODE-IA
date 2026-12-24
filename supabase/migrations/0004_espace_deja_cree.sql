-- Créer un espace qui existe déjà (story 1.5, relecture du 24 décembre 2026).
-- À lancer une seule fois dans le SQL Editor de Supabase, après la 0003.
--
-- Ce qu'elle fait : elle remplace la fonction « creer_espace », et rien d'autre.
-- Les tables, les données, les autres fonctions et les droits ne changent pas :
-- « create or replace » garde les droits donnés par la migration 0003.
--
-- Pourquoi : si la réponse à une première création se perdait, une seconde, avec
-- un autre code, laissait croire que ce second code était le bon.
--
-- Si l'espace existe déjà, la fonction répond seulement « existe_deja » :
--   1. elle ne compare pas le code envoyé au code de l'espace, et n'en dit rien :
--      on ne peut donc pas s'en servir pour deviner un code ;
--   2. elle n'ouvre pas l'espace, et ne change ni son code ni ses essais.

create or replace function public.creer_espace(preuve text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  nouvel_espace uuid;
begin
  if auth.uid() is null or public.session_en_cours() is null then
    raise exception 'SESSION_EXPIREE' using errcode = '42501';
  end if;
  if preuve is null or preuve !~ '^[0-9a-f]{64}$' then
    raise exception 'PREUVE_INVALIDE' using errcode = '22023';
  end if;

  insert into public.espaces_personnels (proprietaire_id, empreinte_code)
  values (auth.uid(), extensions.crypt(preuve, extensions.gen_salt('bf', 10)))
  on conflict (proprietaire_id) do nothing
  returning id into nouvel_espace;

  -- Toujours la même réponse, quel que soit le code envoyé et l'état de l'espace.
  if nouvel_espace is null then
    return jsonb_build_object('etat', 'existe_deja');
  end if;

  insert into public.ouvertures_espace (session_id, espace_id)
  values (public.session_en_cours(), nouvel_espace);

  return public.etat_espace();
end;
$$;
