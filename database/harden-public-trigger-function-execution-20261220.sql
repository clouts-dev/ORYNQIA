-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-20.
-- Preserve the installed trigger/event-trigger behavior while removing public RPC exposure.
ALTER FUNCTION public.rls_auto_enable() SET search_path = pg_catalog;
ALTER FUNCTION public.touch_support_ticket_on_reply() SET search_path = pg_catalog;

REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.touch_support_ticket_on_reply() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.touch_support_ticket_on_reply() FROM anon, authenticated;
