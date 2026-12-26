-- Prevent duplicate question text for the same examination, year and subject.
create unique index if not exists exam_questions_no_normalized_duplicates
on public.exam_questions (
  exam,
  year,
  subject,
  (lower(regexp_replace(btrim(question_text), '\s+', ' ', 'g')))
);

-- Speed up the exact filters used by student question-bank and CBT pages.
create index if not exists exam_questions_student_delivery_idx
on public.exam_questions (exam, subject, year desc)
where is_published = true
  and verification_status = 'approved'
  and rights_status in ('licensed', 'permission_granted', 'original', 'public_domain');

-- Support recent review-queue pagination.
create index if not exists exam_questions_review_queue_idx
on public.exam_questions (created_at desc, id)
where is_published = false or verification_status <> 'approved';
