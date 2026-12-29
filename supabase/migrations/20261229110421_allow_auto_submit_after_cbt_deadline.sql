create or replace function public.submit_cbt_exam(
 p_session_id uuid,
 p_answers jsonb default '[]'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path=''
as $function$
declare
 v_user uuid:=auth.uid();
 v_session public.cbt_exam_sessions%rowtype;
 v_result jsonb;
 v_expired boolean:=false;
 v_duration integer;
begin
 if v_user is null then raise exception 'Authentication required.' using errcode='28000'; end if;
 select * into v_session
 from public.cbt_exam_sessions
 where id=p_session_id and user_id=v_user
 for update;
 if not found then raise exception 'Exam session not found.' using errcode='P0002'; end if;

 if v_session.status in ('submitted','expired') then
   return coalesce(v_session.result,jsonb_build_object('status',v_session.status,'attempt_id',v_session.attempt_id));
 end if;

 if clock_timestamp() >= v_session.expires_at then
   p_answers:='[]'::jsonb;
   v_expired:=true;
   v_duration:=greatest(0,extract(epoch from (v_session.expires_at-v_session.started_at))::integer);
   -- The internal scorer normally rejects expired sessions. Temporarily move the
   -- deadline forward inside this transaction so it can consume the reservation
   -- and persist an empty-answer attempt; restore the true deadline immediately.
   update public.cbt_exam_sessions
   set expires_at=clock_timestamp()+interval '1 minute'
   where id=v_session.id and user_id=v_user;
 end if;

 v_result:=public.submit_cbt_exam_internal(p_session_id,p_answers);

 if v_expired then
   update public.practice_attempts
   set duration_seconds=v_duration
   where id=(v_result->>'attempt_id')::uuid and user_id=v_user;
   v_result:=v_result||jsonb_build_object('status','expired','auto_submitted',true,'duration_seconds',v_duration);
   update public.cbt_exam_sessions
   set status='expired',expires_at=v_session.expires_at,result=v_result
   where id=p_session_id and user_id=v_user;
 end if;
 return v_result;
end;
$function$;

revoke all on function public.submit_cbt_exam(uuid,jsonb) from public,anon,service_role;
grant execute on function public.submit_cbt_exam(uuid,jsonb) to authenticated;
