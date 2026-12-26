-- Enforce ORYNQIA question allowances when a practice attempt is recorded.
-- Limits: Free 10 lifetime; Student 500; Premium 2,000; Pro 5,000 per active period; Annual unlimited.
-- Counting at attempt creation means the quota is charged even if answer-review syncing fails.

drop trigger if exists enforce_question_allowance_before_answer
on public.practice_attempt_answers;

drop trigger if exists enforce_practice_question_allowance
on public.practice_attempt_answers;

drop function if exists private.enforce_practice_question_allowance();

create or replace function private.enforce_question_allowance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_plan text := 'free';
  v_limit integer := 10;
  v_period_start timestamptz := '1970-01-01 00:00:00+00';
  v_used integer;
  v_charge integer := greatest(coalesce(new.total, 0), 0);
begin
  if v_user is null or v_user is distinct from new.user_id then
    raise exception using errcode='42501',
      message='PRACTICE_ATTEMPT_OWNER_MISMATCH';
  end if;

  if v_charge < 1 or v_charge > 200 then
    raise exception using errcode='22023',
      message='INVALID_PRACTICE_QUESTION_COUNT';
  end if;

  select s.plan_code, coalesce(s.starts_at, s.created_at)
    into v_plan, v_period_start
  from public.subscriptions s
  where s.user_id = new.user_id
    and s.status = 'active'
    and (s.starts_at is null or s.starts_at <= now())
    and (s.ends_at is null or s.ends_at > now())
    and (s.approval_required is not true or s.approval_status = 'approved')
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

  if v_plan <> 'free' then
    v_period_start := coalesce(v_period_start, now() - interval '30 days');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.user_id::text, 734921)
  );

  insert into private.question_usage_counters(user_id, period_start, questions_used, updated_at)
  values (new.user_id, v_period_start, v_charge, now())
  on conflict (user_id, period_start) do update
  set questions_used = private.question_usage_counters.questions_used + excluded.questions_used,
      updated_at = now()
  where private.question_usage_counters.questions_used + excluded.questions_used <= v_limit
  returning questions_used into v_used;

  if not found then
    raise exception using errcode='P0001',
      message='QUESTION_ALLOWANCE_EXCEEDED',
      detail=format(
        'Your %s membership allowance is %s questions. Upgrade or wait for your allowance to renew.',
        v_plan, v_limit
      );
  end if;

  return new;
end;
$function$;

drop trigger if exists enforce_question_allowance_on_attempt
on public.practice_attempts;

create trigger enforce_question_allowance_on_attempt
before insert on public.practice_attempts
for each row execute function private.enforce_question_allowance();

revoke all on function private.enforce_question_allowance() from public, anon, authenticated;

-- Backfill historic completed practice attempts into their corresponding allowance period.
insert into private.question_usage_counters(user_id, period_start, questions_used, updated_at)
select
  a.user_id,
  case
    when s.plan_code is null then '1970-01-01 00:00:00+00'::timestamptz
    else coalesce(s.starts_at, s.created_at)
  end as period_start,
  sum(a.total)::integer as questions_used,
  now()
from public.practice_attempts a
left join lateral (
  select sub.plan_code, sub.starts_at, sub.created_at
  from public.subscriptions sub
  where sub.user_id = a.user_id
    and sub.status = 'active'
    and (sub.starts_at is null or sub.starts_at <= coalesce(a.completed_at, a.created_at))
    and (sub.ends_at is null or sub.ends_at > coalesce(a.completed_at, a.created_at))
    and (sub.approval_required is not true or sub.approval_status = 'approved')
  order by sub.starts_at desc nulls last, sub.created_at desc
  limit 1
) s on true
group by a.user_id, 2
on conflict (user_id, period_start) do update
set questions_used = greatest(private.question_usage_counters.questions_used, excluded.questions_used),
    updated_at = now();
