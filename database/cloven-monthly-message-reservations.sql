-- Atomically reserve one CLOVEN AI message against the user's monthly allowance.
-- Only the server-side service role may execute this function.
create or replace function public.reserve_cloven_message(
  p_user_id uuid,
  p_conversation_id uuid,
  p_request_id text,
  p_monthly_limit integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_used integer;
  v_month_start timestamptz;
begin
  if p_user_id is null or p_conversation_id is null
     or p_request_id is null or length(p_request_id) < 8
     or p_monthly_limit is null or p_monthly_limit < 1 or p_monthly_limit > 100000 then
    raise exception 'Invalid CLOVEN usage reservation request';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  v_month_start := date_trunc('month', now() at time zone 'UTC') at time zone 'UTC';

  select count(*)::integer into v_used
  from public.cloven_usage
  where user_id = p_user_id
    and created_at >= v_month_start;

  if v_used >= p_monthly_limit then
    return jsonb_build_object(
      'allowed', false,
      'used', v_used,
      'limit', p_monthly_limit,
      'remaining', 0
    );
  end if;

  insert into public.cloven_usage(
    user_id, conversation_id, request_id, model, input_tokens, output_tokens
  ) values (
    p_user_id, p_conversation_id, p_request_id, 'pending', 0, 0
  );

  return jsonb_build_object(
    'allowed', true,
    'used', v_used + 1,
    'limit', p_monthly_limit,
    'remaining', greatest(0, p_monthly_limit - v_used - 1)
  );
end;
$$;

revoke all on function public.reserve_cloven_message(uuid,uuid,text,integer) from public, anon, authenticated;
grant execute on function public.reserve_cloven_message(uuid,uuid,text,integer) to service_role;
