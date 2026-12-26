-- Approval labels without a reviewer identity and timestamp are not verified approvals.
-- Reset those unpublished records so the question-review queue can process them honestly.
update public.exam_questions
set verification_status = 'unverified',
    verified_by = null,
    verified_at = null,
    verification_notes = concat_ws(E'\n', nullif(verification_notes,''), 'Previous approval marker had no reviewer identity or timestamp; reset for proper manual review.'),
    updated_at = now()
where verification_status = 'approved'
  and (verified_by is null or verified_at is null)
  and is_published = false;
