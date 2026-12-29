create or replace function public.admin_cloven_ai_overview(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days integer := greatest(7, least(coalesce(p_days,30),90));
  v_since timestamptz := now() - make_interval(days => greatest(7, least(coalesce(p_days,30),90)));
  v_result jsonb;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'period_days', v_days,
    'generated_at', now(),
    'summary', jsonb_build_object(
      'requests', (select count(*) from public.cloven_usage u where u.created_at >= v_since),
      'active_students', (select count(distinct u.user_id) from public.cloven_usage u where u.created_at >= v_since),
      'input_tokens', (select coalesce(sum(u.input_tokens),0) from public.cloven_usage u where u.created_at >= v_since),
      'output_tokens', (select coalesce(sum(u.output_tokens),0) from public.cloven_usage u where u.created_at >= v_since),
      'conversations', (select count(*) from public.cloven_conversations c where c.created_at >= v_since),
      'messages', (select count(*) from public.cloven_messages m where m.created_at >= v_since),
      'practice_attempts', (select count(*) from public.practice_attempts a where a.exam = 'CLOVEN AI' and a.created_at >= v_since),
      'average_practice_score', (select coalesce(round(avg(a.percentage),1),0) from public.practice_attempts a where a.exam = 'CLOVEN AI' and a.created_at >= v_since)
    ),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('date', d.day::date, 'requests', coalesce(x.requests,0), 'students', coalesce(x.students,0)) order by d.day)
      from generate_series(date_trunc('day', v_since), date_trunc('day', now()), interval '1 day') as d(day)
      left join (
        select date_trunc('day', u.created_at) as day, count(*) as requests, count(distinct u.user_id) as students
        from public.cloven_usage u where u.created_at >= v_since group by 1
      ) x on x.day = d.day
    ), '[]'::jsonb),
    'models', coalesce((
      select jsonb_agg(jsonb_build_object('model', coalesce(m.model,'Unspecified'), 'requests', m.requests, 'input_tokens', m.input_tokens, 'output_tokens', m.output_tokens) order by m.requests desc)
      from (
        select u.model, count(*) as requests, coalesce(sum(u.input_tokens),0) as input_tokens, coalesce(sum(u.output_tokens),0) as output_tokens
        from public.cloven_usage u where u.created_at >= v_since group by u.model order by count(*) desc limit 8
      ) m
    ), '[]'::jsonb),
    'students', coalesce((
      select jsonb_agg(jsonb_build_object('user_id', s.user_id, 'name', coalesce(nullif(p.full_name,''), nullif(p.username,''), 'Student'), 'requests', s.requests, 'tokens', s.tokens) order by s.requests desc)
      from (
        select u.user_id, count(*) as requests, coalesce(sum(u.input_tokens + u.output_tokens),0) as tokens
        from public.cloven_usage u where u.created_at >= v_since group by u.user_id order by count(*) desc limit 10
      ) s
      left join public.profiles p on p.id = s.user_id
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.admin_cloven_ai_overview(integer) from public, anon;
grant execute on function public.admin_cloven_ai_overview(integer) to authenticated;
