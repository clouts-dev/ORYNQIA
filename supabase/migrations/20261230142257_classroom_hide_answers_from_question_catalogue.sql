create or replace function public.get_published_question_catalogue(
  p_exam text,
  p_subjects text[],
  p_year integer default null,
  p_search text default null,
  p_limit integer default 30,
  p_offset integer default 0
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_premium boolean := false;
  v_total integer := 0;
  v_records jsonb := '[]'::jsonb;
  v_term text := nullif(btrim(p_search), '');
begin
  if v_user is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;
  if nullif(btrim(p_exam), '') is null or p_subjects is null or cardinality(p_subjects) < 1 or cardinality(p_subjects) > 4 then
    raise exception 'Select an examination and between one and four subjects.' using errcode = '22023';
  end if;
  if p_limit is null or p_limit not between 1 and 100 or p_offset is null or p_offset < 0 then
    raise exception 'Invalid question catalogue page.' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.cbt_exam_sessions s
    where s.user_id = v_user and s.status = 'active' and s.expires_at > now()
  ) then
    raise exception 'Finish your active timed exam before opening answer explanations.' using errcode = '55000';
  end if;
  v_premium := public.has_active_question_membership();

  with filtered as (
    select q.id, q.exam, q.year, q.subject, q.topic, q.question_text,
      q.option_a, q.option_b, q.option_c, q.option_d, q.option_e
    from public.exam_questions q
    where q.exam = p_exam
      and exists (
        select 1 from unnest(p_subjects) as selected_subject(subject_name)
        where public.normalize_cbt_subject(q.subject) = public.normalize_cbt_subject(selected_subject.subject_name)
      )
      and (p_year is null or q.year = p_year)
      and q.is_published is true
      and q.verification_status = 'approved'
      and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level = 'free' or (q.access_level = 'premium' and v_premium))
      and (v_term is null or q.question_text ilike '%' || v_term || '%' or coalesce(q.topic, '') ilike '%' || v_term || '%')
  )
  select count(*)::integer into v_total from filtered;

  with filtered as (
    select q.id, q.exam, q.year, q.subject, q.topic, q.question_text,
      q.option_a, q.option_b, q.option_c, q.option_d, q.option_e
    from public.exam_questions q
    where q.exam = p_exam
      and exists (
        select 1 from unnest(p_subjects) as selected_subject(subject_name)
        where public.normalize_cbt_subject(q.subject) = public.normalize_cbt_subject(selected_subject.subject_name)
      )
      and (p_year is null or q.year = p_year)
      and q.is_published is true
      and q.verification_status = 'approved'
      and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level = 'free' or (q.access_level = 'premium' and v_premium))
      and (v_term is null or q.question_text ilike '%' || v_term || '%' or coalesce(q.topic, '') ilike '%' || v_term || '%')
  )
  select coalesce(jsonb_agg(to_jsonb(page_row) order by year desc, id asc), '[]'::jsonb)
  into v_records
  from (select * from filtered order by year desc, id asc limit p_limit offset p_offset) page_row;

  return jsonb_build_object('total', v_total, 'records', v_records);
end;
$function$;

revoke execute on function public.get_published_question_catalogue(text,text[],integer,text,integer,integer) from public, anon;
grant execute on function public.get_published_question_catalogue(text,text[],integer,text,integer,integer) to authenticated;
