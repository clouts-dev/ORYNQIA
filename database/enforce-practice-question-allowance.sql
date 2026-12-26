-- Enforce ORYNQIA question allowances on the server when answer rows are saved.
-- Limits: Free 10 lifetime; Student 500 per active subscription period;
-- Premium 2,000; Pro 5,000; Annual unlimited.
create or replace function private.enforce_practice_question_allowance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_plan text := 'free';
  v_period_start timestamptz := '1970-01-01 00:00:00+00';
  v_limit integer := 10;
  v_used integer := 0;
begin
  if v_user is null or v_user is distinct from new.user_id then
    raise exception 'Authenticated user does not match practice answer owner';
  end if;

  select s.plan_code, coalesce(s.starts_at, s.created_at)
    into v_plan, v_period_start
  from public.subscriptions s
  where s.user_id = v_user
    and s.status = 'active'
    and (not coalesce(s.approval_required, false) or s.approval_status = 'approved')
    and (s.starts_at is null or s.starts_at <= now())
    and (s.ends_at is null or s.ends_at > now())
  order by s.starts_at desc nulls last, s.created_at desc
  limit 1;

  if v_plan is null then
    v_plan := 'free';
    v_period_start := '1970-01-01 00:00:00+00';
  end if;

  v_limit := case v_plan
    when 'student' then 500
    when 'premium' then 2000
    when 'pro' then 5000
    when 'annual' then null
    else 10
  end;

  if v_limit is null then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user::text, 734921)
  );

  select c.questions_used into v_used
  from private.question_usage_counters c
  where c.user_id = v_user
    and c.period_start = v_period_start;

  v_used := coalesce(v_used, 0);
  if v_used >= v_limit then
    raise exception 'QUESTION_ALLOWANCE_EXHAUSTED: % of % questions used for the % plan', v_used, v_limit, v_plan;
  end if;

  insert into private.question_usage_counters(user_id, period_start, questions_used, updated_at)
  values (v_user, v_period_start, 1, now())
  on conflict (user_id, period_start)
  do update set
    questions_used = private.question_usage_counters.questions_used + 1,
    updated_at = now();

  return new;
end;
$function$;

drop trigger if exists enforce_practice_question_allowance
on public.practice_attempt_answers;

create trigger enforce_practice_question_allowance
before insert on public.practice_attempt_answers
for each row execute function private.enforce_practice_question_allowance();

revoke all on function private.enforce_practice_question_allowance() from public, anon, authenticated;
