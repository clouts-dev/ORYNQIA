-- Shared ORYNQIA wallet and ₦1,000 account activation.
create table if not exists public.wallet_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_kobo bigint not null default 0 check (balance_kobo >= 0),
  activation_status text not null default 'pending' check (activation_status in ('pending','active')),
  activated_at timestamptz,
  activation_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  amount_kobo bigint not null check (amount_kobo >= 100000),
  currency text not null default 'NGN' check (currency = 'NGN'),
  status text not null default 'pending' check (status in ('pending','verified','failed')),
  purpose text not null default 'activation_funding' check (purpose in ('activation_funding','wallet_topup')),
  payment_provider text not null default 'paystack',
  paystack_transaction_id bigint unique,
  gateway_fee_kobo bigint,
  gateway_channel text,
  created_at timestamptz not null default now(),
  verified_at timestamptz
);
create index if not exists wallet_transactions_user_created_idx on public.wallet_transactions(user_id,created_at desc);
alter table public.wallet_accounts enable row level security;
alter table public.wallet_transactions enable row level security;
drop policy if exists wallet_accounts_select_own on public.wallet_accounts;
create policy wallet_accounts_select_own on public.wallet_accounts for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists wallet_transactions_select_own on public.wallet_transactions;
create policy wallet_transactions_select_own on public.wallet_transactions for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.wallet_accounts from anon, authenticated;
revoke all on public.wallet_transactions from anon, authenticated;
grant select on public.wallet_accounts to authenticated;
grant select on public.wallet_transactions to authenticated;
grant all on public.wallet_accounts to service_role;
grant all on public.wallet_transactions to service_role;
create or replace function public.credit_verified_wallet_funding(
  p_reference text,p_paystack_transaction_id bigint,p_paid_amount_kobo bigint,
  p_gateway_fee_kobo bigint,p_gateway_channel text,p_paid_at timestamptz
) returns jsonb language plpgsql security definer set search_path=public
as $$
declare v_tx public.wallet_transactions%rowtype; v_new_balance bigint;
begin
 select * into v_tx from public.wallet_transactions where reference=p_reference for update;
 if not found then return jsonb_build_object('success',false,'error','wallet_transaction_not_found'); end if;
 if v_tx.status='verified' then return jsonb_build_object('success',true,'already_processed',true); end if;
 if v_tx.status<>'pending' or p_paid_amount_kobo<>v_tx.amount_kobo or p_paystack_transaction_id is null
   or p_paystack_transaction_id<=0 or p_gateway_fee_kobo is null or p_gateway_fee_kobo<0 then
  return jsonb_build_object('success',false,'error','wallet_payment_validation_failed');
 end if;
 update public.wallet_transactions set status='verified',paystack_transaction_id=p_paystack_transaction_id,
  gateway_fee_kobo=p_gateway_fee_kobo,gateway_channel=p_gateway_channel,verified_at=coalesce(p_paid_at,now())
  where id=v_tx.id;
 insert into public.wallet_accounts(user_id,balance_kobo,activation_status,activated_at,activation_reference)
  values(v_tx.user_id,v_tx.amount_kobo,'active',now(),p_reference)
  on conflict(user_id) do update set balance_kobo=public.wallet_accounts.balance_kobo+excluded.balance_kobo,
   activation_status='active',activated_at=coalesce(public.wallet_accounts.activated_at,now()),
   activation_reference=coalesce(public.wallet_accounts.activation_reference,p_reference),updated_at=now()
  returning balance_kobo into v_new_balance;
 return jsonb_build_object('success',true,'balance_kobo',v_new_balance,'activation_status','active');
exception when unique_violation then return jsonb_build_object('success',false,'error','payment_already_applied');
end; $$;
revoke all on function public.credit_verified_wallet_funding(text,bigint,bigint,bigint,text,timestamptz) from public,anon,authenticated;
grant execute on function public.credit_verified_wallet_funding(text,bigint,bigint,bigint,text,timestamptz) to service_role;
