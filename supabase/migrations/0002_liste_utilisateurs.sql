-- Migration 0002 : la liste des utilisateurs (story 1.4).
-- À lancer une seule fois, en entier, dans le SQL Editor de Supabase.
--
-- Ce qu'elle fait : elle crée une fonction qui donne à l'administrateur le nom,
-- l'e-mail, le rôle et la date d'inscription de chaque compte.
--
-- La fonction vérifie elle-même qui la demande : un collaborateur est refusé.
-- L'application n'a donc pas besoin de la clé secrète. Aucune table n'est créée
-- et les droits des profils ne changent pas.

begin;

-- Le résultat est un seul bloc JSON : l'API de Supabase coupe les listes de
-- lignes à 1 000, et un compte manquerait sans prévenir.
create function public.lister_utilisateurs()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profils
    where id = auth.uid() and role = 'administrateur'
  ) then
    raise exception 'INTROUVABLE' using errcode = '42501';
  end if;

  return (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'nom', p.nom,
          'email', coalesce(u.email, ''),
          'role', p.role,
          'inscrit_le', u.created_at
        )
        order by u.created_at, p.id
      ),
      '[]'::jsonb
    )
    from public.profils p
    join auth.users u on u.id = p.id
  );
end;
$$;

revoke all on function public.lister_utilisateurs()
  from public, anon, authenticated, service_role;
grant execute on function public.lister_utilisateurs() to authenticated;

commit;
