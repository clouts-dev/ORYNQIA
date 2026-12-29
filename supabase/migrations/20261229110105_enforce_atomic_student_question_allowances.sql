-- Reserve student question allowances when a server-scored CBT session starts.
-- Successful submission consumes the reservation; expired sessions release it.
create table if not exists private.question_usage_reservations (
  session_id uuid primary key references public.cbt_exam_sessions(id) on delete cascade,
  user_id uuid not null,
  period_start timestamptz not null,
  reserved_questions integer not null check (reserved_questions > 0),
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','consumed','released')),
  created_at timestamptz not null default pg_catalog.clock_timestamp(),
  consumed_at timestamptz
);
create index if not exists question_usage_reservations_user_pending_idx
  on private.question_usage_reservations(user_id,status,expires_at);
alter table private.question_usage_reservations enable row level security;
revoke all on table private.question_usage_reservations from public,anon,authenticated,service_role;
grant all on table private.question_usage_reservations to postgres;

CREATE OR REPLACE FUNCTION public.start_cbt_exam(p_exam text, p_subjects text[], p_year integer DEFAULT NULL::integer, p_duration_seconds integer DEFAULT 1800, p_question_limit integer DEFAULT 40)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := auth.uid();
  v_session uuid;
  v_questions jsonb;
  v_ids uuid[];
  v_key jsonb;
  v_count integer;
  v_premium boolean := false;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_plan text := 'free';
  v_period_start timestamptz := '1970-01-01 00:00:00+00';
  v_period_end timestamptz;
  v_limit integer := 10;
  v_used integer := 0;
  v_reserved integer := 0;
  v_available integer;
  v_request_limit integer;
begin
  if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
  if nullif(btrim(p_exam),'') is null then raise exception 'Select an examination.' using errcode='22023'; end if;
  if p_subjects is null or cardinality(p_subjects) < 1 or cardinality(p_subjects) > 4 then raise exception 'Select between one and four subjects.' using errcode='22023'; end if;
  if p_duration_seconds not between 60 and 14400 then raise exception 'Duration must be between 1 minute and 4 hours.' using errcode='22023'; end if;
  if p_question_limit not between 1 and 200 then raise exception 'Question count must be between 1 and 200.' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text, 0));

  select s.plan_code, coalesce(s.starts_at,s.created_at), s.ends_at
    into v_plan, v_period_start, v_period_end
  from public.subscriptions s
  where s.user_id=v_user and s.status='active'
    and (not s.approval_required or s.approval_status='approved')
    and (s.starts_at is null or s.starts_at<=v_now)
    and (s.ends_at is null or s.ends_at>v_now)
  order by s.starts_at desc nulls last,s.created_at desc
  limit 1;

  if v_plan is null then
    v_plan := 'free';
    v_period_start := '1970-01-01 00:00:00+00';
  end if;

  v_limit := case v_plan when 'student' then 500 when 'premium' then 2000 when 'pro' then 5000 when 'annual' then null else 10 end;
  v_premium := v_plan in ('student','premium','pro','annual');

  update private.question_usage_reservations
    set status='released'
    where user_id=v_user and status='pending' and expires_at<=v_now;

  if v_limit is not null then
    select coalesce(c.questions_used,0) into v_used
    from private.question_usage_counters c
    where c.user_id=v_user and c.period_start=v_period_start;
    v_used := coalesce(v_used,0);

    select coalesce(sum(r.reserved_questions),0)::integer into v_reserved
    from private.question_usage_reservations r
    where r.user_id=v_user and r.period_start=v_period_start
      and r.status='pending' and r.expires_at>v_now;

    v_available := greatest(v_limit-v_used-v_reserved,0);
    if v_available<=0 then
      raise exception 'QUESTION_ALLOWANCE_EXHAUSTED: Your % membership question allowance has been used or reserved.',v_plan using errcode='P0001';
    end if;
    v_request_limit := least(p_question_limit,v_available);
  else
    v_request_limit := p_question_limit;
  end if;

  with eligible as (
    select q.*,
      (select jsonb_agg(x.value order by x.ord)
       from jsonb_array_elements(jsonb_build_array(q.option_a,q.option_b,q.option_c,q.option_d,q.option_e)) with ordinality x(value,ord)
       where x.value is not null and jsonb_typeof(x.value)='string' and length(btrim(x.value #>> '{}'))>0) as options
    from public.exam_questions q
    where q.exam=p_exam and q.subject=any(p_subjects)
      and (p_year is null or q.year=p_year)
      and q.is_published is true and q.verification_status='approved'
      and q.rights_status in ('licensed','permission_granted','original','public_domain')
      and (q.access_level='free' or (q.access_level='premium' and v_premium))
  ), chosen as (
    select e.*,row_number() over(order by random()) as seq
    from eligible e where e.options is not null and jsonb_array_length(e.options)>=2
  )
  select
    coalesce(jsonb_agg(jsonb_build_object('id',id,'exam',exam,'year',year,'subject',subject,'topic',topic,'question_text',question_text,'options',options) order by seq),'[]'::jsonb),
    coalesce(array_agg(id order by seq),'{}'::uuid[]),
    coalesce(jsonb_agg(
      (select (x.ord-1)::integer
       from jsonb_array_elements(options) with ordinality x(value,ord)
       where x.value = to_jsonb(case upper(correct_option) when 'A' then option_a when 'B' then option_b when 'C' then option_c when 'D' then option_d when 'E' then option_e end)
       limit 1
      ) order by seq
    ),'[]'::jsonb),
    count(*)::integer
  into v_questions,v_ids,v_key,v_count
  from chosen where seq<=v_request_limit;

  if v_count=0 then raise exception 'No published, approved and accessible questions match this selection.' using errcode='P0002'; end if;
  if exists(select 1 from jsonb_array_elements(v_key) x where x='null'::jsonb) then
    raise exception 'A selected question has an invalid answer key; please contact support.' using errcode='23514';
  end if;

  insert into public.cbt_exam_sessions(user_id,exam,subjects,question_ids,answer_key,question_snapshot,started_at,expires_at)
  values(v_user,p_exam,p_subjects,v_ids,v_key,v_questions,v_now,v_now+make_interval(secs=>p_duration_seconds))
  returning id into v_session;

  insert into private.question_usage_reservations(session_id,user_id,period_start,reserved_questions,expires_at)
  values(v_session,v_user,v_period_start,v_count,v_now+make_interval(secs=>p_duration_seconds));

  return jsonb_build_object('session_id',v_session,'exam',p_exam,'subjects',p_subjects,'started_at',v_now,
    'expires_at',v_now+make_interval(secs=>p_duration_seconds),'duration_seconds',p_duration_seconds,
    'question_count',v_count,'questions',v_questions);
end;
$function$


CREATE OR REPLACE FUNCTION public.submit_cbt_exam(p_session_id uuid, p_answers jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid();
 v_session public.cbt_exam_sessions%rowtype;
 v_total integer;
 v_score integer:=0;
 v_attempt uuid;
 v_percent numeric;
 v_duration integer;
 v_answer jsonb;
 v_idx integer;
 v_q jsonb;
 v_correct integer;
 v_selected integer;
 v_review jsonb:='[]'::jsonb;
 v_reservation private.question_usage_reservations%rowtype;
begin
 if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
 if p_answers is null or jsonb_typeof(p_answers)<>'array' then raise exception 'Answers must be an array.' using errcode='22023'; end if;

 select * into v_session from public.cbt_exam_sessions where id=p_session_id and user_id=v_user for update;
 if not found then raise exception 'Exam session not found.' using errcode='P0002'; end if;
 if v_session.status in ('submitted','expired') then
   return coalesce(v_session.result,jsonb_build_object('status',v_session.status,'attempt_id',v_session.attempt_id));
 end if;
 if v_session.expires_at<=pg_catalog.clock_timestamp() then
   raise exception 'This CBT session has expired. Start a new practice session.' using errcode='P0001';
 end if;

 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text, 0));

 select * into v_reservation from private.question_usage_reservations
 where session_id=v_session.id for update;
 if not found or v_reservation.status<>'pending' then
   raise exception 'The question allowance reservation for this session is unavailable. Please start a new practice session.' using errcode='P0001';
 end if;

 if jsonb_array_length(p_answers)>cardinality(v_session.question_ids) then raise exception 'Too many submitted answers.' using errcode='22023'; end if;
 if exists(
   select 1 from jsonb_array_elements(p_answers) a
   where nullif(a->>'question_id','') is null
      or not ((a->>'question_id')::uuid=any(v_session.question_ids))
      or (a->'selected_option' is not null and a->'selected_option'<>'null'::jsonb
          and ((a->>'selected_option') !~ '^[0-4]$'))
 ) then raise exception 'An answer references an invalid question or option.' using errcode='22023'; end if;
 if (select count(*) from jsonb_array_elements(p_answers) a) <>
    (select count(distinct (a->>'question_id')) from jsonb_array_elements(p_answers) a) then
   raise exception 'Duplicate answers are not allowed.' using errcode='22023';
 end if;

 v_total:=cardinality(v_session.question_ids);
 for v_idx in 1..v_total loop
  v_q:=v_session.question_snapshot->(v_idx-1);
  select a into v_answer from jsonb_array_elements(p_answers) a where a->>'question_id'=v_q->>'id' limit 1;
  v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
  v_correct:=(v_session.answer_key->>(v_idx-1))::integer;
  if v_selected is not null and v_selected=v_correct then v_score:=v_score+1; end if;
  v_review:=v_review||jsonb_build_array(jsonb_build_object('question_id',v_q->>'id','question_order',v_idx,
    'selected_option',v_selected,'correct_option',v_correct,'is_correct',(v_selected is not null and v_selected=v_correct)));
 end loop;
 v_percent:=round(v_score::numeric/nullif(v_total,0)*100,2);
 v_duration:=greatest(0,least(extract(epoch from (least(pg_catalog.clock_timestamp(),v_session.expires_at)-v_session.started_at))::integer,
   extract(epoch from (v_session.expires_at-v_session.started_at))::integer));

 insert into public.practice_attempts(user_id,exam,subject,score,total,practice_mode,started_at,completed_at,duration_seconds,settings)
 values(v_user,v_session.exam,array_to_string(v_session.subjects,', '),v_score,v_total,'timed',v_session.started_at,pg_catalog.clock_timestamp(),v_duration,
   jsonb_build_object('cbt_session_id',v_session.id,'subjects',v_session.subjects,'server_scored',true)) returning id into v_attempt;

 for v_idx in 1..v_total loop
  v_q:=v_session.question_snapshot->(v_idx-1);
  select a into v_answer from jsonb_array_elements(p_answers) a where a->>'question_id'=v_q->>'id' limit 1;
  v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
  v_correct:=(v_session.answer_key->>(v_idx-1))::integer;
  insert into public.practice_attempt_answers(attempt_id,user_id,question_id,question_order,question_text,subject,question_year,options,selected_option,correct_option,is_correct,explanation)
  select v_attempt,v_user,(v_q->>'id')::uuid,v_idx,q.question_text,q.subject,q.year,v_q->'options',v_selected,v_correct,
    (v_selected is not null and v_selected=v_correct),q.explanation from public.exam_questions q where q.id=(v_q->>'id')::uuid;
 end loop;

 insert into private.question_usage_counters(user_id,period_start,questions_used,updated_at)
 values(v_reservation.user_id,v_reservation.period_start,v_reservation.reserved_questions,pg_catalog.clock_timestamp())
 on conflict(user_id,period_start) do update
 set questions_used=private.question_usage_counters.questions_used+excluded.questions_used,
     updated_at=excluded.updated_at;

 update private.question_usage_reservations
 set status='consumed',consumed_at=pg_catalog.clock_timestamp()
 where session_id=v_session.id and status='pending';

 update public.cbt_exam_sessions set status='submitted',submitted_at=pg_catalog.clock_timestamp(),attempt_id=v_attempt,
  result=jsonb_build_object('status','submitted','attempt_id',v_attempt,'score',v_score,'total',v_total,
    'percentage',v_percent,'duration_seconds',v_duration,'answer_review',v_review)
 where id=v_session.id;

 return (select result from public.cbt_exam_sessions where id=v_session.id);
end;
$function$


revoke all on function public.start_cbt_exam(text,text[],integer,integer,integer) from public,anon;
revoke all on function public.submit_cbt_exam(uuid,jsonb) from public,anon;
grant execute on function public.start_cbt_exam(text,text[],integer,integer,integer) to authenticated,service_role;
grant execute on function public.submit_cbt_exam(uuid,jsonb) to authenticated,service_role;
