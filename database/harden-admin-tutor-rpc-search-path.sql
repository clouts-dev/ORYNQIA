-- Harden administrator-only SECURITY DEFINER routines against object shadowing.
create or replace function public.admin_release_tutor_earning(p_ledger_id uuid, p_new_status text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_new_status not in ('available','reversed') then
    raise exception 'Invalid release status';
  end if;
  update public.tutor_wallet_ledger
  set status=p_new_status
  where id=p_ledger_id and entry_type='session_sale' and status='pending';
  return found;
end;
$$;

create or replace function public.admin_verify_tutor_payout_profile(p_user_id uuid, p_verified boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Administrator access required';
  end if;
  update public.tutor_payout_profiles
  set is_verified=p_verified,updated_at=now()
  where user_id=p_user_id;
  return found;
end;
$$;

revoke all on function public.admin_release_tutor_earning(uuid,text) from public, anon;
revoke all on function public.admin_verify_tutor_payout_profile(uuid,boolean) from public, anon;
grant execute on function public.admin_release_tutor_earning(uuid,text) to authenticated, service_role;
grant execute on function public.admin_verify_tutor_payout_profile(uuid,boolean) to authenticated, service_role;
