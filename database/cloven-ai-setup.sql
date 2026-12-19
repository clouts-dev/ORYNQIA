-- CLOVEN AI data foundation for ORYNQIA
-- Run in Supabase SQL Editor after the existing ORYNQIA setup.
create table if not exists public.cloven_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  mode text not null default 'general' check (mode in ('general','explain','exam_prep','writing','career','study_plan')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.cloven_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.cloven_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  model text,
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now()
);
create table if not exists public.cloven_saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references public.cloven_conversations(id) on delete set null,
  message_id uuid references public.cloven_messages(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.cloven_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references public.cloven_conversations(id) on delete set null,
  request_id text unique,
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists cloven_conversations_user_updated_idx on public.cloven_conversations(user_id, updated_at desc);
create index if not exists cloven_messages_conversation_created_idx on public.cloven_messages(conversation_id, created_at);
create index if not exists cloven_saved_items_user_created_idx on public.cloven_saved_items(user_id, created_at desc);
create index if not exists cloven_usage_user_created_idx on public.cloven_usage(user_id, created_at desc);
alter table public.cloven_conversations enable row level security;
alter table public.cloven_messages enable row level security;
alter table public.cloven_saved_items enable row level security;
alter table public.cloven_usage enable row level security;
drop policy if exists "Users manage own CLOVEN conversations" on public.cloven_conversations;
create policy "Users manage own CLOVEN conversations" on public.cloven_conversations for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users read own CLOVEN messages" on public.cloven_messages;
create policy "Users read own CLOVEN messages" on public.cloven_messages for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users add own CLOVEN messages" on public.cloven_messages;
create policy "Users add own CLOVEN messages" on public.cloven_messages for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Users manage own CLOVEN saved items" on public.cloven_saved_items;
create policy "Users manage own CLOVEN saved items" on public.cloven_saved_items for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users read own CLOVEN usage" on public.cloven_usage;
create policy "Users read own CLOVEN usage" on public.cloven_usage for select to authenticated using (user_id = (select auth.uid()));
-- Usage records are written only by the trusted server, never by browser clients.
revoke insert, update, delete on public.cloven_usage from anon, authenticated;
