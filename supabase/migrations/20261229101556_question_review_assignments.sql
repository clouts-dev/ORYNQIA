create table if not exists public.question_review_assignments (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.exam_questions(id) on delete cascade,
  assigned_to uuid not null references auth.users(id) on delete restrict,
  assigned_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'assigned'
    check (status in ('assigned','in_progress','completed','returned')),
  due_at timestamptz,
  reviewer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists question_review_assignments_reviewer_idx
  on public.question_review_assignments (assigned_to, status, due_at);
create index if not exists question_review_assignments_question_idx
  on public.question_review_assignments (question_id, created_at desc);
create unique index if not exists question_review_assignments_one_active_per_question
  on public.question_review_assignments (question_id)
  where status in ('assigned','in_progress');
alter table public.question_review_assignments enable row level security;
revoke all on public.question_review_assignments from anon, authenticated;
grant select, insert, update, delete on public.question_review_assignments to authenticated;
drop policy if exists "admins manage question review assignments" on public.question_review_assignments;
create policy "admins manage question review assignments"
  on public.question_review_assignments
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
