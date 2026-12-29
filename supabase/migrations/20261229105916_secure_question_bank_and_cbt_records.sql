-- Keep the raw question bank strictly administrator-only. Student exams must use
-- start_cbt_exam(), which stores the answer key server-side and returns snapshots
-- without answer keys.
drop policy if exists "approved rights-cleared exam questions are readable" on public.exam_questions;
drop policy if exists "published free exam questions are publicly readable" on public.exam_questions;
drop policy if exists "admins read exam questions" on public.exam_questions;
create policy "admins read exam questions"
  on public.exam_questions for select to authenticated
  using ((select private.is_admin()));

-- The ingestion staging area contains raw provider payloads and unreviewed answers.
-- It is not a client-facing API; only trusted backend/service-role processes may use it.
alter table public.question_source_staging enable row level security;
revoke all on table public.question_source_staging from anon, authenticated;

-- Review assignment and audit data remain administrator-only.
alter table public.question_review_assignments enable row level security;
alter table public.exam_question_review_audit enable row level security;
revoke all on table public.question_review_assignments from anon;
revoke all on table public.exam_question_review_audit from anon;
revoke all on table public.exam_question_review_audit from authenticated;
grant select on table public.exam_question_review_audit to authenticated;

-- Do not permit client roles to bypass the audited RPC workflow for timed exams.
revoke all on table public.cbt_exam_sessions from anon, authenticated;

-- Lock down direct writes to answer records; inserts are performed by the
-- server-side submit_cbt_exam() transaction after it computes the score.
revoke insert, update, delete on table public.practice_attempt_answers from anon, authenticated;

-- Restrict direct attempt creation and mutation to the server; students retain
-- their existing owner-scoped SELECT policy for history and analytics.
revoke insert, update, delete on table public.practice_attempts from anon, authenticated;

comment on table public.exam_questions is
  'Restricted answer-key source. Only administrators can read/write through RLS; students use server-side CBT RPCs.';
comment on table public.question_source_staging is
  'Private ingestion staging. No anon/authenticated access; trusted backend only.';
