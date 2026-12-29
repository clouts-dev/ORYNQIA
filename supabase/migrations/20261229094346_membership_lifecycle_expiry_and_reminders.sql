create table if not exists public.membership_lifecycle_events (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('product_entitlement','subscription')),
  source_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (event_key in ('expires_7d','expires_3d','expires_1d','expired')),
  created_at timestamptz not null default now(),
  unique (source_type, source_id, event_key)
);

alter table public.membership_lifecycle_events enable row level security;
revoke all on table public.membership_lifecycle_events from anon, authenticated;
grant all on table public.membership_lifecycle_events to service_role;

create index if not exists product_entitlements_expiry_scan_idx
  on public.product_entitlements (ends_at)
  where status = 'active' and ends_at is not null;

create index if not exists subscriptions_expiry_scan_idx
  on public.subscriptions (ends_at)
  where status = 'active' and ends_at is not null;

create or replace function public.process_membership_lifecycle()
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_expired_entitlements integer := 0;
  v_expired_subscriptions integer := 0;
  v_notifications integer := 0;
begin
  update public.product_entitlements
  set status = 'expired'
  where status = 'active'
    and ends_at is not null
    and ends_at <= now();
  get diagnostics v_expired_entitlements = row_count;

  update public.subscriptions
  set status = 'expired'
  where status = 'active'
    and ends_at is not null
    and ends_at <= now();
  get diagnostics v_expired_subscriptions = row_count;

  with candidates as (
    select
      'product_entitlement'::text as source_type,
      e.id as source_id,
      e.user_id,
      case
        when e.status = 'expired' then 'expired'
        when e.ends_at <= now() + interval '1 day' then 'expires_1d'
        when e.ends_at <= now() + interval '3 days' then 'expires_3d'
        else 'expires_7d'
      end as event_key,
      case
        when e.status = 'expired' then 'CLOVEN AI membership expired'
        when e.ends_at <= now() + interval '1 day' then 'CLOVEN AI membership expires soon'
        else 'CLOVEN AI membership renewal reminder'
      end as title,
      case
        when e.status = 'expired' then 'Your ' || coalesce(e.plan_name, e.plan_code, 'CLOVEN AI') || ' membership has expired. Renew your plan to restore its premium benefits.'
        else 'Your ' || coalesce(e.plan_name, e.plan_code, 'CLOVEN AI') || ' membership is scheduled to expire on ' || to_char(e.ends_at at time zone 'UTC', 'DD Mon YYYY HH24:MI') || ' UTC. Renew before it expires to keep your premium benefits.'
      end as body,
      'https://clovenai.orynqia.name.ng/membership.html'::text as action_url
    from public.product_entitlements e
    where e.product_code = 'cloven_ai'
      and e.status in ('active','expired')
      and e.ends_at is not null
      and (
        e.status = 'expired'
        or (e.status = 'active' and e.ends_at > now() and e.ends_at <= now() + interval '7 days')
      )

    union all

    select
      'subscription'::text as source_type,
      s.id as source_id,
      s.user_id,
      case
        when s.status = 'expired' then 'expired'
        when s.ends_at <= now() + interval '1 day' then 'expires_1d'
        when s.ends_at <= now() + interval '3 days' then 'expires_3d'
        else 'expires_7d'
      end as event_key,
      case
        when s.status = 'expired' then 'ORYNQIA subscription expired'
        when s.ends_at <= now() + interval '1 day' then 'ORYNQIA subscription expires soon'
        else 'ORYNQIA subscription renewal reminder'
      end as title,
      case
        when s.status = 'expired' then 'Your ' || coalesce(s.plan_name, s.plan_code, 'ORYNQIA') || ' subscription has expired. Renew your plan to restore its premium benefits.'
        else 'Your ' || coalesce(s.plan_name, s.plan_code, 'ORYNQIA') || ' subscription is scheduled to expire on ' || to_char(s.ends_at at time zone 'UTC', 'DD Mon YYYY HH24:MI') || ' UTC. Renew before it expires to keep your premium benefits.'
      end as body,
      'https://orynqia.name.ng/'::text as action_url
    from public.subscriptions s
    where s.status in ('active','expired')
      and s.ends_at is not null
      and (
        s.status = 'expired'
        or (s.status = 'active' and s.ends_at > now() and s.ends_at <= now() + interval '7 days')
      )
  ),
  inserted_events as (
    insert into public.membership_lifecycle_events
      (source_type, source_id, user_id, event_key)
    select source_type, source_id, user_id, event_key
    from candidates
    on conflict (source_type, source_id, event_key) do nothing
    returning source_type, source_id, user_id, event_key
  ),
  inserted_notifications as (
    insert into public.cloven_notifications
      (user_id, category, title, body, action_url)
    select c.user_id, 'membership', c.title, c.body, c.action_url
    from candidates c
    join inserted_events i
      on i.source_type = c.source_type
     and i.source_id = c.source_id
     and i.user_id = c.user_id
     and i.event_key = c.event_key
    returning id
  )
  select count(*)::integer into v_notifications from inserted_notifications;

  return jsonb_build_object(
    'expired_entitlements', v_expired_entitlements,
    'expired_subscriptions', v_expired_subscriptions,
    'notifications_created', v_notifications,
    'processed_at', now()
  );
end;
$function$;

revoke all on function public.process_membership_lifecycle() from public, anon, authenticated;
grant execute on function public.process_membership_lifecycle() to service_role;
