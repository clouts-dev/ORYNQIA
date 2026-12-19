-- ORYNQIA database setup
-- Run this entire script once in Supabase > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  target_exam text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam text not null,
  subject text,
  score integer not null default 0 check (score >= 0),
  total integer not null default 0 check (total >= 0),
  percentage numeric(5,2) generated always as (
    case when total > 0 then round((score::numeric / total::numeric) * 100, 2) else 0 end
  ) stored,
  created_at timestamptz not null default now()
);
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_name text not null default 'Premium',
  status text not null default 'pending' check (status in ('pending','active','cancelled','expired')),
  starts_at timestamptz,
  ends_at timestamptz,
  paystack_reference text unique,
  created_at timestamptz not null default now()
);
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  exam text,
  subject text,
  year integer,
  file_path text not null,
  is_premium boolean not null default true,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.subscriptions enable row level security;
alter table public.study_materials enable row level security;
drop policy if exists "Students read own profile" on public.profiles;
create policy "Students read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "Students insert own profile" on public.profiles;
create policy "Students insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "Students update own profile" on public.profiles;
create policy "Students update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "Students read own attempts" on public.practice_attempts;
create policy "Students read own attempts" on public.practice_attempts for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Students add own attempts" on public.practice_attempts;
create policy "Students add own attempts" on public.practice_attempts for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Students read own subscriptions" on public.subscriptions;
create policy "Students read own subscriptions" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Students read available materials" on public.study_materials;
create policy "Students read available materials" on public.study_materials for select to authenticated using (
  published = true and (
    is_premium = false or exists (
      select 1 from public.subscriptions s
      where s.user_id = (select auth.uid()) and s.status = 'active'
        and (s.ends_at is null or s.ends_at > now())
    )
  )
);
insert into storage.buckets (id,name,public) values ('study-pdfs','study-pdfs',false)
on conflict (id) do nothing;
drop policy if exists "Students download allowed study PDFs" on storage.objects;
create policy "Students download allowed study PDFs" on storage.objects for select to authenticated using (
  bucket_id = 'study-pdfs' and exists (
    select 1 from public.study_materials m
    where m.file_path = storage.objects.name and m.published = true
      and (
        m.is_premium = false or exists (
          select 1 from public.subscriptions s
          where s.user_id = (select auth.uid()) and s.status = 'active'
            and (s.ends_at is null or s.ends_at > now())
        )
      )
  )
);
-- Important: subscriptions and study_materials are intentionally not writable by students.
-- Add/manage these records from a trusted admin/backend only.