-- Align every premium entitlement path with manual subscription approval.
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
      and s.plan_code in ('premium','pro','annual')
      and (s.starts_at is null or s.starts_at <= now())
      and (s.ends_at is null or s.ends_at > now())
      and (s.approval_required is not true or s.approval_status = 'approved')
  );
$function$;

-- Enforce the exact same approval rule when each answer consumes allowance.
create or replace function private.enforce_question_allowance()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
 v_plan text := 'free';
 v_limit integer := 10;
 v_period_start timestamptz := '1970-01-01 00:00:00+00';
 v_used integer;
begin
 select s.plan_code,coalesce(s.starts_at,s.created_at)
 into v_plan,v_period_start
 from public.subscriptions s
 where s.user_id=new.user_id
   and s.status='active'
   and (s.starts_at is null or s.starts_at<=now())
   and (s.ends_at is null or s.ends_at>now())
   and (s.approval_required is not true or s.approval_status='approved')
 order by s.starts_at desc nulls last,s.created_at desc
 limit 1;

 if v_plan is null then
  v_plan:='free';
  v_period_start:='1970-01-01 00:00:00+00';
 end if;

 v_limit:=case v_plan
   when 'student' then 500
   when 'premium' then 2000
   when 'pro' then 5000
   when 'annual' then null
   else 10
 end;

 if v_limit is null then return new; end if;
 if v_plan<>'free' then
  v_period_start:=coalesce(v_period_start,now()-interval '30 days');
 end if;

 insert into private.question_usage_counters(user_id,period_start,questions_used,updated_at)
 values(new.user_id,v_period_start,1,now())
 on conflict(user_id,period_start) do update
 set questions_used=private.question_usage_counters.questions_used+1,
     updated_at=now()
 where private.question_usage_counters.questions_used<v_limit
 returning questions_used into v_used;

 if not found then
  raise exception using errcode='P0001',
   message='QUESTION_ALLOWANCE_EXCEEDED',
   detail=format('Your %s membership allowance is %s questions. Upgrade or wait for your allowance to renew.',v_plan,v_limit);
 end if;
 return new;
end;
$function$;
