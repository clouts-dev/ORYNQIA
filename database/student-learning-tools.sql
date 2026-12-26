-- ORYNQIA student learning tools
-- Apply with Supabase SQL editor or the connected Supabase SQL tool.
-- Both tables are private to their owner unless a custom test is explicitly shared.

create table if not exists public.saved_exam_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.exam_questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint saved_exam_questions_user_question_unique unique (user_id, question_id)
);
alter table public.saved_exam_questions enable row level security;
revoke all on table public.saved_exam_questions from anon, authenticated;
grant select, insert, delete on table public.saved_exam_questions to authenticated;
drop policy if exists "Students read own saved exam questions" on public.saved_exam_questions;
create policy "Students read own saved exam questions" on public.saved_exam_questions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Students save own exam questions" on public.saved_exam_questions;
create policy "Students save own exam questions" on public.saved_exam_questions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Students remove own saved exam questions" on public.saved_exam_questions;
create policy "Students remove own saved exam questions" on public.saved_exam_questions for delete to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.custom_practice_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  exam text not null,
  subject text not null,
  year integer,
  question_count integer not null check (question_count between 5 and 60),
  duration_minutes integer not null check (duration_minutes between 5 and 180),
  question_ids uuid[] not null check (cardinality(question_ids) between 5 and 60),
  invite_code text not null unique default md5(gen_random_uuid()::text || clock_timestamp()::text),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists custom_practice_tests_user_created_idx on public.custom_practice_tests(user_id, created_at desc);
alter table public.custom_practice_tests enable row level security;
revoke all on table public.custom_practice_tests from anon, authenticated;
grant select, insert, update, delete on table public.custom_practice_tests to authenticated;
drop policy if exists "Students read own or shared custom tests" on public.custom_practice_tests;
create policy "Students read own or shared custom tests" on public.custom_practice_tests for select to authenticated using ((select auth.uid()) = user_id or is_public = true);
drop policy if exists "Students create own custom tests" on public.custom_practice_tests;
create policy "Students create own custom tests" on public.custom_practice_tests for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Students update own custom tests" on public.custom_practice_tests;
create policy "Students update own custom tests" on public.custom_practice_tests for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Students delete own custom tests" on public.custom_practice_tests;
create policy "Students delete own custom tests" on public.custom_practice_tests for delete to authenticated using ((select auth.uid()) = user_id);
