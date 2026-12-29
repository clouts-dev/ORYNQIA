create or replace function public.sync_offline_cbt_attempt(
  p_client_attempt_id uuid,
  p_exam text,
  p_subject text,
  p_practice_mode text,
  p_started_at timestamptz,
  p_duration_seconds integer,
  p_answers jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_existing public.practice_attempts%rowtype;
  v_attempt uuid;
  v_total integer;
  v_score integer := 0;
  v_answer jsonb;
  v_q public.exam_questions%rowtype;
  v_options jsonb;
  v_correct_index integer;
  v_selected integer;
  v_question_id uuid;
  v_idx integer := 0;
  v_premium boolean := false;
  v_now timestamptz := clock_timestamp();
begin
  if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
  if p_client_attempt_id is null then raise exception 'A client attempt ID is required.' using errcode='22023'; end if;
  if nullif(btrim(p_exam),'') is null or nullif(btrim(p_subject),'') is null then
    raise exception 'Exam and subject are required.' using errcode='22023';
  end if;
  if p_practice_mode not in ('timed','practice','single','general','wounds') then
    raise exception 'Invalid practice mode.' using errcode='22023';
  end if;
  if p_duration_seconds is null or p_duration_seconds not between 0 and 14400 then
    raise exception 'Invalid practice duration.' using errcode='22023';
  end if;
  if p_started_at is null or p_started_at > v_now + interval '5 minutes' then
    raise exception 'Invalid attempt start time.' using errcode='22023';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) not between 1 and 200 then
    raise exception 'Answers must contain between 1 and 200 questions.' using errcode='22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_answers) a
    where nullif(a->>'question_id','') is null
       or (a->>'selected_option' is not null and a->'selected_option' <> 'null'::jsonb
           and (jsonb_typeof(a->'selected_option') <> 'number' or (a->>'selected_option') !~ '^[0-4]$'))
  ) then raise exception 'An answer contains an invalid question ID or option.' using errcode='22023'; end if;
  if (select count(*) from jsonb_array_elements(p_answers)) <>
     (select count(distinct (a->>'question_id')) from jsonb_array_elements(p_answers) a) then
    raise exception 'Duplicate question answers are not allowed.' using errcode='22023';
  end if;

  select * into v_existing
  from public.practice_attempts
  where user_id=v_user and client_attempt_id=p_client_attempt_id
  limit 1;
  if found then
    return jsonb_build_object('attempt_id',v_existing.id,'score',v_existing.score,
      'total',v_existing.total,'percentage',v_existing.percentage,'duplicate',true);
  end if;

  v_premium := public.has_active_question_membership();
  v_total := jsonb_array_length(p_answers);

  for v_answer in select value from jsonb_array_elements(p_answers)
  loop
    v_question_id := (v_answer->>'question_id')::uuid;
    select * into v_q
    from public.exam_questions q
    where q.id=v_question_id
      and q.exam=p_exam
      and q.subject=any(string_to_array(p_subject, ', '))
      and q.is_published is true
      and q.verification_status='approved'
      and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level='free' or (q.access_level='premium' and v_premium));
    if not found then
      raise exception 'A saved question is no longer published or accessible; the attempt was not synced.' using errcode='P0002';
    end if;

    select coalesce(jsonb_agg(to_jsonb(opt) order by ord) filter(where nullif(btrim(opt),'') is not null),'[]'::jsonb)
    into v_options
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord);

    select count(*)::integer - 1 into v_correct_index
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord)
    where ord <= case upper(v_q.correct_option) when 'A' then 1 when 'B' then 2 when 'C' then 3 when 'D' then 4 when 'E' then 5 end
      and nullif(btrim(opt),'') is not null;

    v_selected := case when jsonb_typeof(v_answer->'selected_option')='number'
      then (v_answer->>'selected_option')::integer else null end;
    if v_correct_index is null or v_correct_index < 0 then
      raise exception 'A saved question has an invalid answer key.' using errcode='23514';
    end if;
    if v_selected is not null and v_selected=v_correct_index then v_score := v_score + 1; end if;
    v_idx := v_idx + 1;
  end loop;

  insert into public.practice_attempts(
    user_id,exam,subject,score,total,practice_mode,started_at,completed_at,duration_seconds,settings,client_attempt_id
  ) values (
    v_user,p_exam,p_subject,v_score,v_total,p_practice_mode,p_started_at,v_now,p_duration_seconds,
    jsonb_build_object('offline_sync',true,'server_scored',true),p_client_attempt_id
  ) returning id into v_attempt;

  v_idx := 0;
  for v_answer in select value from jsonb_array_elements(p_answers)
  loop
    v_idx := v_idx + 1;
    v_question_id := (v_answer->>'question_id')::uuid;
    select * into v_q from public.exam_questions where id=v_question_id;
    select coalesce(jsonb_agg(to_jsonb(opt) order by ord) filter(where nullif(btrim(opt),'') is not null),'[]'::jsonb)
    into v_options
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord);
    select count(*)::integer - 1 into v_correct_index
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord)
    where ord <= case upper(v_q.correct_option) when 'A' then 1 when 'B' then 2 when 'C' then 3 when 'D' then 4 when 'E' then 5 end
      and nullif(btrim(opt),'') is not null;
    v_selected := case when jsonb_typeof(v_answer->'selected_option')='number'
      then (v_answer->>'selected_option')::integer else null end;
    insert into public.practice_attempt_answers(
      attempt_id,user_id,question_id,question_order,question_text,subject,question_year,
      options,selected_option,correct_option,is_correct,explanation
    ) values (
      v_attempt,v_user,v_question_id,v_idx,v_q.question_text,v_q.subject,v_q.year,
      v_options,v_selected,v_correct_index,(v_selected is not null and v_selected=v_correct_index),v_q.explanation
    );
  end loop;

  return jsonb_build_object('attempt_id',v_attempt,'score',v_score,'total',v_total,
    'percentage',round(v_score::numeric/nullif(v_total,0)*100,2),'duplicate',false);
end;
$function$;

revoke all on function public.sync_offline_cbt_attempt(uuid,text,text,text,timestamptz,integer,jsonb) from public, anon;
grant execute on function public.sync_offline_cbt_attempt(uuid,text,text,text,timestamptz,integer,jsonb) to authenticated;
