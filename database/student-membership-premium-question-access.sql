-- Allow paid Student membership to unlock premium question-bank records.
-- Admin-only SdashAPI source testing/review remains separate.
create or replace function public.has_active_question_membership()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = (select auth.uid())
      and s.status = 'active'
      and s.plan_code in ('student','premium','pro','annual')
      and (s.starts_at is null or s.starts_at <= now())
      and (s.ends_at is null or s.ends_at > now())
      and (s.approval_required is not true or s.approval_status = 'approved')
  );
$function$;

revoke all on function public.has_active_question_membership() from public, anon;
grant execute on function public.has_active_question_membership() to authenticated, service_role;

drop policy if exists "approved rights-cleared exam questions are readable" on public.exam_questions;
create policy "approved rights-cleared exam questions are readable"
on public.exam_questions for select to authenticated
using (
  (select private.is_admin())
  or (
    is_published = true
    and verification_status = 'approved'
    and rights_status in ('licensed','permission_granted','original','public_domain')
    and (
      access_level = 'free'
      or (access_level = 'premium' and (select public.has_active_question_membership()))
    )
  )
);

comment on function public.has_active_question_membership() is
'Checks active approved Student, Premium, Pro or Annual subscription for premium question-bank access. Does not grant admin source-management access.';
