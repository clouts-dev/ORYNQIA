alter function public.submit_cbt_exam(uuid,jsonb) rename to submit_cbt_exam_internal;
revoke all on function public.submit_cbt_exam_internal(uuid,jsonb) from public,anon,authenticated,service_role;

create function public.submit_cbt_exam(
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
 end if;

 v_result:=public.submit_cbt_exam_internal(p_session_id,p_answers);

 if v_expired then
   v_result:=v_result||jsonb_build_object('status','expired','auto_submitted',true);
   update public.cbt_exam_sessions
   set status='expired',result=v_result
   where id=p_session_id and user_id=v_user;
 end if;
 return v_result;
end;
$function$;

revoke all on function public.submit_cbt_exam(uuid,jsonb) from public,anon,service_role;
grant execute on function public.submit_cbt_exam(uuid,jsonb) to authenticated;
