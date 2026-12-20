-- ORYNQIA account profile + preferences and community policy correction
-- Additive only: no existing profile, post, group, order, or question data is deleted.
alter table public.profiles
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists phone text,
  add column if not exists institution text,
  add column if not exists study_level text,
  add column if not exists bio text;
create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null and length(trim(username)) > 0;
create table if not exists public.account_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  study_reminders boolean not null default true,
  product_updates boolean not null default true,
  email_notifications boolean not null default true,
  marketing_emails boolean not null default false,
  analytics_cookies boolean not null default false,
  timezone text not null default 'Africa/Lagos',
  updated_at timestamptz not null default now()
);
alter table public.account_preferences enable row level security;
drop policy if exists "users manage own account preferences" on public.account_preferences;
create policy "users manage own account preferences"
  on public.account_preferences for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.account_preferences to authenticated;
drop policy if exists "read discoverable groups" on public.student_groups;
create policy "read discoverable groups"
  on public.student_groups for select to authenticated
  using (
    privacy = 'public'
    or created_by = (select auth.uid())
    or exists (
      select 1 from public.group_memberships m
      where m.group_id = student_groups.id
        and m.user_id = (select auth.uid())
        and m.status = 'active'
    )
  );
drop policy if exists "members create group posts" on public.group_posts;
create policy "members create group posts"
  on public.group_posts for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.group_memberships m
      where m.group_id = group_posts.group_id
        and m.user_id = (select auth.uid())
        and m.status = 'active'
    )
  );
