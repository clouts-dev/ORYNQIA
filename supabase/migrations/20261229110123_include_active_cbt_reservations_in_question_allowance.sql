-- Report active CBT question reservations in the authoritative allowance response.
CREATE OR REPLACE FUNCTION public.get_my_question_allowance()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid:=auth.uid();
  v_plan text:='free';
  v_period_start timestamptz:='1970-01-01 00:00:00+00';
  v_period_end timestamptz;
  v_limit integer:=10;
  v_used integer:=0;
  v_reserved integer:=0;
  v_remaining integer;
  v_pending_plan text;
  v_pending_ends_at timestamptz;
begin
  if v_user is null then raise exception 'Authentication required'; end if;

  select s.plan_code,coalesce(s.starts_at,s.created_at),s.ends_at
  into v_plan,v_period_start,v_period_end
  from public.subscriptions s
  where s.user_id=v_user and s.status='active'
    and (not s.approval_required or s.approval_status='approved')
    and (s.starts_at is null or s.starts_at<=now())
    and (s.ends_at is null or s.ends_at>now())
  order by s.starts_at desc nulls last,s.created_at desc
  limit 1;

  if v_plan is null then
    v_plan:='free';
    v_period_start:='1970-01-01 00:00:00+00';
  end if;

  select s.plan_code,s.ends_at
  into v_pending_plan,v_pending_ends_at
  from public.subscriptions s
  where s.user_id=v_user
    and s.status='pending'
    and s.approval_required
    and s.approval_status='pending'
    and s.ends_at>now()
  order by s.created_at desc
  limit 1;

  v_limit:=case v_plan when 'student' then 500 when 'premium' then 2000 when 'pro' then 5000 when 'annual' then null else 10 end;

  if v_limit is not null then
    if v_plan<>'free' then v_period_start:=coalesce(v_period_start,now()-interval '30 days'); end if;
    select c.questions_used into v_used
    from private.question_usage_counters c
    where c.user_id=v_user and c.period_start=v_period_start;
    v_used:=coalesce(v_used,0);

    select coalesce(sum(r.reserved_questions),0)::integer into v_reserved
    from private.question_usage_reservations r
    where r.user_id=v_user and r.period_start=v_period_start
      and r.status='pending' and r.expires_at>now();

    v_remaining:=greatest(v_limit-v_used-v_reserved,0);
  else
    select coalesce(sum(r.reserved_questions),0)::integer into v_reserved
    from private.question_usage_reservations r
    where r.user_id=v_user and r.status='pending' and r.expires_at>now();
  end if;

  return jsonb_build_object(
    'plan',v_plan,
    'question_limit',v_limit,
    'questions_used',v_used,
    'questions_reserved',v_reserved,
    'questions_remaining',v_remaining,
    'resets_at',case when v_plan in ('free','annual') then null else v_period_end end,
    'unlimited',v_limit is null,
    'pending_approval',v_pending_plan is not null,
    'pending_plan',v_pending_plan,
    'pending_ends_at',v_pending_ends_at
  );
end;
$function$

revoke all on function public.get_my_question_allowance() from public,anon;
grant execute on function public.get_my_question_allowance() to authenticated,service_role;
