create table if not exists public.orynqia_developer_commerce_profiles (
  project_id uuid primary key references public.orynqia_developer_projects(id) on delete cascade,
  owner_id uuid not null, merchant_name text not null, paystack_subaccount_code text,
  webhook_url text, webhook_secret text,
  platform_fee_minor integer not null default 0 check(platform_fee_minor>=0),
  currency text not null default 'NGN' check(currency in ('NGN')),
  live_enabled boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.orynqia_developer_payment_sessions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.orynqia_developer_projects(id) on delete cascade,
  owner_id uuid not null, reference text not null unique, provider text not null default 'paystack',
  amount_minor bigint not null check(amount_minor>0), currency text not null default 'NGN' check(currency in ('NGN')),
  customer_email text not null, checkout_url text, provider_transaction_id bigint,
  status text not null default 'pending' check(status in ('pending','paid','failed','abandoned','refunded')),
  provider_payload jsonb, created_at timestamptz not null default now(), paid_at timestamptz
);
create table if not exists public.orynqia_developer_payment_events (
  id uuid primary key default gen_random_uuid(), provider_event_key text not null unique,
  project_id uuid references public.orynqia_developer_projects(id) on delete set null,
  reference text, event_type text not null, payload jsonb not null, verified boolean not null default false,
  received_at timestamptz not null default now(), processed_at timestamptz
);
create table if not exists public.orynqia_developer_webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.orynqia_developer_payment_events(id) on delete cascade,
  project_id uuid not null references public.orynqia_developer_projects(id) on delete cascade,
  destination_url text not null, attempt_count integer not null default 0,
  response_status integer, response_excerpt text,
  status text not null default 'pending' check(status in ('pending','delivered','retry','failed')),
  next_attempt_at timestamptz not null default now(), delivered_at timestamptz,
  created_at timestamptz not null default now(), unique(event_id,project_id)
);
alter table public.orynqia_developer_commerce_profiles enable row level security;
alter table public.orynqia_developer_payment_sessions enable row level security;
alter table public.orynqia_developer_payment_events enable row level security;
alter table public.orynqia_developer_webhook_deliveries enable row level security;
revoke all on public.orynqia_developer_commerce_profiles,public.orynqia_developer_payment_sessions,public.orynqia_developer_payment_events,public.orynqia_developer_webhook_deliveries from public,anon,authenticated;
grant select,insert,update,delete on public.orynqia_developer_commerce_profiles,public.orynqia_developer_payment_sessions,public.orynqia_developer_payment_events,public.orynqia_developer_webhook_deliveries to service_role;
