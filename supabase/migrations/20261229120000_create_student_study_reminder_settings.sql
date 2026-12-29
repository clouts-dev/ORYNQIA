-- Account-scoped study reminder preferences. Delivery is handled by the Study Plan while it is open;
-- this table does not claim to provide background push delivery.
create table if not exists public.student_study_reminder_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reminder_enabled boolean not null default false,
  reminder_time time without time zone not null default '18:00',
  reminder_days smallint[] not null default array[1,2,3,4,5,6,7]::smallint[],
  timezone text not null default 'Africa/Lagos',
  updated_at timestamptz not null default now(),
  constraint student_study_reminder_days_valid
    check (cardinality(reminder_days) between 1 and 7
      and reminder_days <@ array[1,2,3,4,5,6,7]::smallint[]),
  constraint student_study_reminder_timezone_length
    check (char_length(timezone) between 1 and 64)
);
alter table public.student_study_reminder_settings enable row level security;
create policy "Students can read own study reminder settings"
  on public.student_study_reminder_settings for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Students can insert own study reminder settings"
  on public.student_study_reminder_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Students can update own study reminder settings"
  on public.student_study_reminder_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Students can delete own study reminder settings"
  on public.student_study_reminder_settings for delete to authenticated
  using ((select auth.uid()) = user_id);
revoke all on table public.student_study_reminder_settings from anon, public;
grant select, insert, update, delete on table public.student_study_reminder_settings to authenticated;
