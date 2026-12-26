-- The circle membership helpers are RLS helpers for signed-in members.
-- Anonymous callers have no membership and do not need direct RPC access.
alter function public.ajoora_is_circle_member(uuid) set search_path = '';
alter function public.ajoora_is_circle_organiser(uuid) set search_path = '';

revoke all on function public.ajoora_is_circle_member(uuid) from public, anon;
revoke all on function public.ajoora_is_circle_organiser(uuid) from public, anon;

grant execute on function public.ajoora_is_circle_member(uuid) to authenticated, service_role;
grant execute on function public.ajoora_is_circle_organiser(uuid) to authenticated, service_role;
