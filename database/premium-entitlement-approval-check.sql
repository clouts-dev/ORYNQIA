-- Keep premium question access aligned with the approval-aware allowance RPC.
-- An active subscription that requires manual approval is not entitled until approved.
create or replace function public.has_active_premium()
returns boolean
language sql
stable
set search_path to ''
as $function$
  select exists (
    select 1
    from public.subscriptions as s
    where s.user_id = (select auth.uid())
      and s.status = 'active'
      and (s.starts_at is null or s.starts_at <= now())
      and (s.ends_at is null or s.ends_at > now())
      and (s.approval_required is not true or s.approval_status = 'approved')
  );
$function$;
