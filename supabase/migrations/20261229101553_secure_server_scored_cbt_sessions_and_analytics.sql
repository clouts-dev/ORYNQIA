-- Server-issued CBT sessions. The answer key is stored only in this RLS-locked table.
create table if not exists public.cbt_exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam text not null,
  subjects text[] not null,
  question_ids uuid[] not null,
  answer_key jsonb not null,
  question_snapshot jsonb not null,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  status text not null default 'active' check (status in ('active','submitted','expired')),
  attempt_id uuid references public.practice_attempts(id) on delete set null,
  result jsonb,
  created_at timestamptz not null default now(),
  constraint cbt_exam_sessions_question_count check (cardinality(question_ids) between 1 and 200),
  constraint cbt_exam_sessions_duration check (expires_at > started_at)
);
create index if not exists cbt_exam_sessions_user_created_idx on public.cbt_exam_sessions(user_id, created_at desc);
alter table public.cbt_exam_sessions enable row level security;
revoke all on public.cbt_exam_sessions from anon, authenticated;
grant all on public.cbt_exam_sessions to service_role;

create or replace function public.start_cbt_exam(p_exam text,p_subjects text[],p_year integer default null,p_duration_seconds integer default 1800,p_question_limit integer default 40)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid(); v_session uuid; v_questions jsonb; v_ids uuid[]; v_key jsonb; v_count integer;
 v_premium boolean:=false; v_now timestamptz:=clock_timestamp();
begin
 if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
 if nullif(btrim(p_exam),'') is null then raise exception 'Select an examination.' using errcode='22023'; end if;
 if p_subjects is null or cardinality(p_subjects)<1 or cardinality(p_subjects)>4 then raise exception 'Select between one and four subjects.' using errcode='22023'; end if;
 if p_duration_seconds not between 60 and 14400 then raise exception 'Duration must be between 1 minute and 4 hours.' using errcode='22023'; end if;
 if p_question_limit not between 1 and 200 then raise exception 'Question count must be between 1 and 200.' using errcode='22023'; end if;
 select public.has_active_question_membership() into v_premium;
 with eligible as (
  select q.*,(select jsonb_agg(x.value order by x.ord) from jsonb_array_elements(jsonb_build_array(q.option_a,q.option_b,q.option_c,q.option_d,q.option_e)) with ordinality x(value,ord)
   where x.value is not null and jsonb_typeof(x.value)='string' and length(btrim(x.value #>> '{}'))>0) as options
  from public.exam_questions q where q.exam=p_exam and q.subject=any(p_subjects) and (p_year is null or q.year=p_year)
   and q.is_published is true and q.verification_status='approved'
   and q.rights_status in ('licensed','permission_granted','original','public_domain')
   and (q.access_level='free' or (q.access_level='premium' and v_premium))
 ), chosen as (
  select e.*,row_number() over(order by random()) as seq from eligible e where e.options is not null and jsonb_array_length(e.options)>=2
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'exam',exam,'year',year,'subject',subject,'topic',topic,'question_text',question_text,'options',options) order by seq),'[]'::jsonb),
  coalesce(array_agg(id order by seq),'{}'::uuid[]),
  coalesce(jsonb_agg((select (x.ord-1)::integer from jsonb_array_elements(options) with ordinality x(value,ord)
   where x.ord=case upper(correct_option) when 'A' then 1 when 'B' then 2 when 'C' then 3 when 'D' then 4 when 'E' then 5 end) order by seq),'[]'::jsonb),
  count(*)::integer
 into v_questions,v_ids,v_key,v_count from chosen where seq<=p_question_limit;
 if v_count=0 then raise exception 'No published, approved and accessible questions match this selection.' using errcode='P0002'; end if;
 insert into public.cbt_exam_sessions(user_id,exam,subjects,question_ids,answer_key,question_snapshot,started_at,expires_at)
 values(v_user,p_exam,p_subjects,v_ids,v_key,v_questions,v_now,v_now+make_interval(secs=>p_duration_seconds)) returning id into v_session;
 return jsonb_build_object('session_id',v_session,'exam',p_exam,'subjects',p_subjects,'started_at',v_now,'expires_at',v_now+make_interval(secs=>p_duration_seconds),'duration_seconds',p_duration_seconds,'question_count',v_count,'questions',v_questions);
end; $$;

create or replace function public.submit_cbt_exam(p_session_id uuid,p_answers jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid(); v_session public.cbt_exam_sessions%rowtype; v_total integer; v_score integer:=0; v_attempt uuid;
 v_percent numeric; v_duration integer; v_answer jsonb; v_idx integer; v_q jsonb; v_correct integer; v_selected integer; v_review jsonb:='[]'::jsonb;
begin
 if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
 if jsonb_typeof(coalesce(p_answers,'[]'::jsonb))<>'array' then raise exception 'Answers must be an array.' using errcode='22023'; end if;
 select * into v_session from public.cbt_exam_sessions where id=p_session_id and user_id=v_user for update;
 if not found then raise exception 'Exam session not found.' using errcode='P0002'; end if;
 if v_session.status in ('submitted','expired') then return coalesce(v_session.result,jsonb_build_object('status',v_session.status,'attempt_id',v_session.attempt_id)); end if;
 if jsonb_array_length(p_answers)>cardinality(v_session.question_ids) then raise exception 'Too many submitted answers.' using errcode='22023'; end if;
 v_total:=cardinality(v_session.question_ids);
 for v_idx in 1..v_total loop
  v_q:=v_session.question_snapshot->(v_idx-1);
  select a into v_answer from jsonb_array_elements(p_answers) a where a->>'question_id'=v_q->>'id' limit 1;
  v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
  v_correct:=(v_session.answer_key->>(v_idx-1))::integer;
  if v_selected is not null and v_selected=v_correct then v_score:=v_score+1; end if;
  v_review:=v_review||jsonb_build_array(jsonb_build_object('question_id',v_q->>'id','question_order',v_idx,'selected_option',v_selected,'correct_option',v_correct,'is_correct',(v_selected is not null and v_selected=v_correct)));
 end loop;
 v_percent:=round(v_score::numeric/nullif(v_total,0)*100,2);
 v_duration:=greatest(0,least(extract(epoch from (least(clock_timestamp(),v_session.expires_at)-v_session.started_at))::integer,extract(epoch from (v_session.expires_at-v_session.started_at))::integer));
 insert into public.practice_attempts(user_id,exam,subject,score,total,practice_mode,started_at,completed_at,duration_seconds,settings)
 values(v_user,v_session.exam,array_to_string(v_session.subjects,', '),v_score,v_total,'timed',v_session.started_at,clock_timestamp(),v_duration,jsonb_build_object('cbt_session_id',v_session.id,'subjects',v_session.subjects,'server_scored',true)) returning id into v_attempt;
 for v_idx in 1..v_total loop
  v_q:=v_session.question_snapshot->(v_idx-1);
  select a into v_answer from jsonb_array_elements(p_answers) a where a->>'question_id'=v_q->>'id' limit 1;
  v_selected:=case when jsonb_typeof(v_answer->'selected_option')='number' then (v_answer->>'selected_option')::integer else null end;
  v_correct:=(v_session.answer_key->>(v_idx-1))::integer;
  insert into public.practice_attempt_answers(attempt_id,user_id,question_id,question_order,question_text,subject,question_year,options,selected_option,correct_option,is_correct,explanation)
  select v_attempt,v_user,(v_q->>'id')::uuid,v_idx,q.question_text,q.subject,q.year,v_q->'options',v_selected,v_correct,(v_selected is not null and v_selected=v_correct),q.explanation
  from public.exam_questions q where q.id=(v_q->>'id')::uuid;
 end loop;
 update public.cbt_exam_sessions set status='submitted',submitted_at=clock_timestamp(),attempt_id=v_attempt,
  result=jsonb_build_object('status','submitted','attempt_id',v_attempt,'score',v_score,'total',v_total,'percentage',v_percent,'duration_seconds',v_duration,'answer_review',v_review)
 where id=v_session.id;
 return (select result from public.cbt_exam_sessions where id=v_session.id);
end; $$;

create or replace function public.get_cbt_performance_summary()
returns jsonb language sql stable security definer set search_path=''
as $$
 with mine as (select * from public.practice_attempts where user_id=auth.uid() and completed_at is not null),
 subject_stats as (
  select trim(s) as subject,count(*) as attempts,sum(score) as correct,sum(total) as questions,
   round(sum(score)::numeric/nullif(sum(total),0)*100,2) as accuracy
  from mine m cross join lateral unnest(string_to_array(coalesce(m.subject,''),', ')) s where trim(s)<>'' group by trim(s)
 )
 select jsonb_build_object(
  'attempts',(select count(*) from mine),'questions_answered',(select coalesce(sum(total),0) from mine),
  'correct_answers',(select coalesce(sum(score),0) from mine),'average_accuracy',(select coalesce(round(avg(percentage),2),0) from mine),
  'recent_attempts',coalesce((select jsonb_agg(jsonb_build_object('id',id,'exam',exam,'subject',subject,'score',score,'total',total,'percentage',percentage,'completed_at',completed_at,'duration_seconds',duration_seconds) order by completed_at desc) from (select * from mine order by completed_at desc limit 20) r),'[]'::jsonb),
  'subject_performance',coalesce((select jsonb_agg(jsonb_build_object('subject',subject,'attempts',attempts,'correct',correct,'questions',questions,'accuracy',accuracy) order by accuracy asc) from subject_stats),'[]'::jsonb)
 );
$$;

revoke all on function public.start_cbt_exam(text,text[],integer,integer,integer) from public,anon;
revoke all on function public.submit_cbt_exam(uuid,jsonb) from public,anon;
revoke all on function public.get_cbt_performance_summary() from public,anon;
grant execute on function public.start_cbt_exam(text,text[],integer,integer,integer) to authenticated;
grant execute on function public.submit_cbt_exam(uuid,jsonb) to authenticated;
grant execute on function public.get_cbt_performance_summary() to authenticated;
