-- ORYNQIA question bank foundation
-- Run once in Supabase SQL Editor after the main ORYNQIA setup.
create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam text not null check (exam in ('JAMB UTME','WAEC','NECO','GCE','Post-UTME','SAT','TOEFL')),
  year integer not null check (year between 2010 and 2100),
  subject text not null,
  topic text,
  question_text text not null,
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  option_e text,
  correct_option text not null check (correct_option in ('A','B','C','D','E')),
  explanation text not null,
  source_name text,
  source_url text,
  rights_status text not null default 'unverified'
    check (rights_status in ('unverified','licensed','permission_granted','original','public_domain')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists exam_questions_exam_year_subject_idx
  on public.exam_questions (exam, year, subject);
create index if not exists exam_questions_published_idx
  on public.exam_questions (is_published, exam, year);
alter table public.exam_questions enable row level security;
drop policy if exists "Students read published cleared questions" on public.exam_questions;
create policy "Students read published cleared questions"
  on public.exam_questions for select to anon, authenticated
  using (
    is_published = true
    and rights_status in ('licensed','permission_granted','original','public_domain')
  );
-- Deliberately no student insert/update/delete policies. Question publishing/importing
-- must be performed by a trusted administrator or backend, not from the public website.
