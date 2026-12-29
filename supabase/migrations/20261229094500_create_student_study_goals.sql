-- Personal daily and weekly study targets. Applied to Supabase project mekiuquhbnorwigijsqa.
create table if not exists public.student_study_goals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_goal_minutes smallint not null default 60 check (daily_goal_minutes between 15 and 480),
  weekly_goal_sessions smallint not null default 5 check (weekly_goal_sessions between 1 and 50),
  updated_at timestamptz not null default now()
);
alter table public.student_study_goals enable row level security;
drop policy if exists student_study_goals_select_own on public.student_study_goals;
drop policy if exists student_study_goals_insert_own on public.student_study_goals;
drop policy if exists student_study_goals_update_own on public.student_study_goals;
drop policy if exists student_study_goals_delete_own on public.student_study_goals;
create policy student_study_goals_select_own on public.student_study_goals for select to authenticated using ((select auth.uid()) = user_id);
create policy student_study_goals_insert_own on public.student_study_goals for insert to authenticated with check ((select auth.uid()) = user_id);
create policy student_study_goals_update_own on public.student_study_goals for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy student_study_goals_delete_own on public.student_study_goals for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.student_study_goals to authenticated;
