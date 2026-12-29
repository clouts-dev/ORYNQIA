-- Revalidate and server-score legacy offline attempts, applying the same
-- membership question allowance as online CBT sessions.
CREATE OR REPLACE FUNCTION public.sync_offline_cbt_attempt(p_client_attempt_id uuid, p_exam text, p_subject text, p_practice_mode text, p_started_at timestamp with time zone, p_duration_seconds integer, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid:=auth.uid(); v_existing public.practice_attempts%rowtype; v_attempt uuid;
  v_total integer; v_score integer:=0; v_answer jsonb; v_q public.exam_questions%rowtype;
  v_options jsonb; v_correct_index integer; v_selected integer; v_question_id uuid; v_idx integer:=0;
  v_premium boolean:=false; v_now timestamptz:=pg_catalog.clock_timestamp();
  v_plan text:='free'; v_period_start timestamptz:='1970-01-01 00:00:00+00';
  v_period_end timestamptz; v_limit integer:=10; v_used integer:=0; v_reserved integer:=0;
begin
  if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
  if p_client_attempt_id is null then raise exception 'A client attempt ID is required.' using errcode='22023'; end if;
  if nullif(btrim(p_exam),'') is null or nullif(btrim(p_subject),'') is null then raise exception 'Exam and subject are required.' using errcode='22023'; end if;
  if p_practice_mode not in ('timed','practice','single','general','wounds') then raise exception 'Invalid practice mode.' using errcode='22023'; end if;
  if p_duration_seconds is null or p_duration_seconds not between 0 and 14400 then raise exception 'Invalid practice duration.' using errcode='22023'; end if;
  if p_started_at is null or p_started_at > v_now + interval '5 minutes' then raise exception 'Invalid attempt start time.' using errcode='22023'; end if;
  if p_answers is null or jsonb_typeof(p_answers)<>'array' or jsonb_array_length(p_answers) not between 1 and 200 then raise exception 'Answers must contain between 1 and 200 questions.' using errcode='22023'; end if;
  if exists(select 1 from jsonb_array_elements(p_answers) a where nullif(a->>'question_id','') is null or (a->'selected_option' is not null and a->'selected_option'<>'null'::jsonb and (jsonb_typeof(a->'selected_option')<>'number' or (a->>'selected_option') !~ '^[0-4]$'))) then raise exception 'An answer contains an invalid question ID or option.' using errcode='22023'; end if;
  if (select count(*) from jsonb_array_elements(p_answers))<>(select count(distinct(a->>'question_id')) from jsonb_array_elements(p_answers) a) then raise exception 'Duplicate question answers are not allowed.' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
  select * into v_existing from public.practice_attempts where user_id=v_user and client_attempt_id=p_client_attempt_id limit 1;
  if found then return jsonb_build_object('attempt_id',v_existing.id,'score',v_existing.score,'total',v_existing.total,'percentage',v_existing.percentage,'duplicate',true); end if;

  select s.plan_code,coalesce(s.starts_at,s.created_at),s.ends_at into v_plan,v_period_start,v_period_end
  from public.subscriptions s where s.user_id=v_user and s.status='active'
    and (not s.approval_required or s.approval_status='approved')
    and (s.starts_at is null or s.starts_at<=v_now) and (s.ends_at is null or s.ends_at>v_now)
  order by s.starts_at desc nulls last,s.created_at desc limit 1;
  if v_plan is null then v_plan:='free';v_period_start:='1970-01-01 00:00:00+00';end if;
  v_limit:=case v_plan when 'student' then 500 when 'premium' then 2000 when 'pro' then 5000 when 'annual' then null else 10 end;
  v_premium:=v_plan in ('student','premium','pro','annual');
  v_total:=jsonb_array_length(p_answers);

  if v_limit is not null then
    select coalesce(c.questions_used,0) into v_used from private.question_usage_counters c where c.user_id=v_user and c.period_start=v_period_start;
    v_used:=coalesce(v_used,0);
    select coalesce(sum(r.reserved_questions),0)::integer into v_reserved from private.question_usage_reservations r
    where r.user_id=v_user and r.period_start=v_period_start and r.status='pending' and r.expires_at>v_now;
    if v_used+v_reserved+v_total>v_limit then raise exception 'QUESTION_ALLOWANCE_EXHAUSTED: This saved offline attempt exceeds your remaining membership question allowance.' using errcode='P0001'; end if;
  end if;

  for v_answer in select value from jsonb_array_elements(p_answers) loop
    v_question_id:=(v_answer->>'question_id')::uuid;
    select * into v_q from public.exam_questions q where q.id=v_question_id and q.exam=p_exam
      and q.subject=any(string_to_array(p_subject,', ')) and q.is_published is true
      and q.verification_status='approved' and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level='free' or (q.access_level='premium' and v_premium));
    if not found then raise exception 'A saved question is no longer published or accessible; the attempt was not synced.' using errcode='P0002'; end if;
    select coalesce(jsonb_agg(to_jsonb(opt) order by ord) filter(where nullif(btrim(opt),'') is not null),'[]'::jsonb) into v_options
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord);
    select count(*)::integer-1 into v_correct_index from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord)
    where ord<=case upper(v_q.correct_option) when 'A' then 1 when 'B' then 2 when 'C' then 3 when 'D' then 4 when 'E' then 5 end and nullif(btrim(opt),'') is not null;
    v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
    if v_correct_index is null or v_correct_index<0 then raise exception 'A saved question has an invalid answer key.' using errcode='23514'; end if;
    if v_selected is not null and v_selected=v_correct_index then v_score:=v_score+1;end if;
    v_idx:=v_idx+1;
  end loop;

  insert into public.practice_attempts(user_id,exam,subject,score,total,practice_mode,started_at,completed_at,duration_seconds,settings,client_attempt_id)
  values(v_user,p_exam,p_subject,v_score,v_total,p_practice_mode,p_started_at,v_now,p_duration_seconds,jsonb_build_object('offline_sync',true,'server_scored',true),p_client_attempt_id)
  returning id into v_attempt;

  v_idx:=0;
  for v_answer in select value from jsonb_array_elements(p_answers) loop
    v_idx:=v_idx+1;v_question_id:=(v_answer->>'question_id')::uuid;
    select * into v_q from public.exam_questions where id=v_question_id;
    select coalesce(jsonb_agg(to_jsonb(opt) order by ord) filter(where nullif(btrim(opt),'') is not null),'[]'::jsonb) into v_options
    from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord);
    select count(*)::integer-1 into v_correct_index from unnest(array[v_q.option_a,v_q.option_b,v_q.option_c,v_q.option_d,v_q.option_e]) with ordinality as opts(opt,ord)
    where ord<=case upper(v_q.correct_option) when 'A' then 1 when 'B' then 2 when 'C' then 3 when 'D' then 4 when 'E' then 5 end and nullif(btrim(opt),'') is not null;
    v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
    insert into public.practice_attempt_answers(attempt_id,user_id,question_id,question_order,question_text,subject,question_year,options,selected_option,correct_option,is_correct,explanation)
    values(v_attempt,v_user,v_question_id,v_idx,v_q.question_text,v_q.subject,v_q.year,v_options,v_selected,v_correct_index,(v_selected is not null and v_selected=v_correct_index),v_q.explanation);
  end loop;

  if v_limit is not null then
    insert into private.question_usage_counters(user_id,period_start,questions_used,updated_at) values(v_user,v_period_start,v_total,v_now)
    on conflict(user_id,period_start) do update set questions_used=private.question_usage_counters.questions_used+excluded.questions_used,updated_at=excluded.updated_at;
  end if;
  return jsonb_build_object('attempt_id',v_attempt,'score',v_score,'total',v_total,'percentage',round(v_score::numeric/nullif(v_total,0)*100,2),'duplicate',false);
end;
$function$

