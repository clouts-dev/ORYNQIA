create or replace function public.get_published_topic_catalogue(p_exam text, p_subject text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_premium boolean := false;
  v_rows jsonb;
begin
  if v_user is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;
  if nullif(btrim(p_exam), '') is null or nullif(btrim(p_subject), '') is null then
    raise exception 'Choose an examination and subject.' using errcode = '22023';
  end if;
  v_premium := public.has_active_question_membership();
  select coalesce(
    jsonb_agg(
      jsonb_build_object('topic', topic, 'question_count', n, 'latest_year', latest_year)
      order by topic
    ), '[]'::jsonb
  )
  into v_rows
  from (
    select coalesce(nullif(btrim(q.topic), ''), 'General practice') as topic,
      count(*)::integer as n, max(q.year)::integer as latest_year
    from public.exam_questions q
    where q.exam = p_exam
      and public.normalize_cbt_subject(q.subject) = public.normalize_cbt_subject(p_subject)
      and q.is_published is true
      and q.verification_status = 'approved'
      and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level = 'free' or (q.access_level = 'premium' and v_premium))
    group by coalesce(nullif(btrim(q.topic), ''), 'General practice')
  ) x;
  return v_rows;
end;
$function$;
revoke execute on function public.get_published_topic_catalogue(text,text) from public, anon;
grant execute on function public.get_published_topic_catalogue(text,text) to authenticated;
