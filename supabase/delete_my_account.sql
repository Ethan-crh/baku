-- Suppression de compte par l'utilisateur lui-même (bouton « Supprimer mon
-- compte » du menu compte, components/Navbar.tsx).
--
-- À exécuter une fois dans Supabase → SQL Editor.
--
-- Le navigateur ne peut pas supprimer un utilisateur d'auth.users : seule une
-- fonction « security definer » (exécutée avec les droits de son
-- propriétaire) le peut. Elle n'efface que le compte connecté (auth.uid()),
-- et seuls les utilisateurs connectés peuvent l'appeler.
--
-- Pseudo, amitiés et notes (friends_and_ratings.sql) sont effacés
-- automatiquement avec le compte (« on delete cascade »).

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Non connecté';
  end if;

  delete from public.watched_episodes where user_id = uid;
  delete from public.user_shows where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
