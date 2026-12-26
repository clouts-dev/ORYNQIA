create or replace function public.enforce_exam_question_quality()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  option_count integer;
  answer_option text;
begin
  new.updated_at := now();

  if new.question_text is null or length(btrim(new.question_text)) < 8 then
    raise exception 'Question text must contain at least 8 non-space characters.';
  end if;

  if new.explanation is null or length(btrim(new.explanation)) < 8 then
    raise exception 'An explanation of at least 8 non-space characters is required.';
  end if;

  option_count :=
    (case when nullif(btrim(new.option_a), '') is not null then 1 else 0 end) +
    (case when nullif(btrim(new.option_b), '') is not null then 1 else 0 end) +
    (case when nullif(btrim(new.option_c), '') is not null then 1 else 0 end) +
    (case when nullif(btrim(new.option_d), '') is not null then 1 else 0 end) +
    (case when nullif(btrim(new.option_e), '') is not null then 1 else 0 end);

  if option_count < 2 then
    raise exception 'At least two non-empty answer options are required.';
  end if;

  answer_option := case upper(new.correct_option)
    when 'A' then new.option_a
    when 'B' then new.option_b
    when 'C' then new.option_c
    when 'D' then new.option_d
    when 'E' then new.option_e
    else null
  end;

  if nullif(btrim(answer_option), '') is null then
    raise exception 'The selected correct answer must point to a non-empty option.';
  end if;

  if new.verification_status in ('answer_checked', 'approved') then
    if new.verified_by is null or new.verified_at is null then
      raise exception 'Answer verification requires a reviewer identity and timestamp.';
    end if;
    if nullif(btrim(new.verification_notes), '') is null then
      raise exception 'Answer verification requires reviewer notes describing the reference checked.';
    end if;
  end if;

  if new.verification_status = 'approved' or new.is_published then
    if new.verification_status <> 'approved' then
      raise exception 'A question must be answer-approved before publication.';
    end if;
    if new.rights_status not in ('licensed', 'permission_granted', 'original', 'public_domain') then
      raise exception 'Question rights must be verified before publication.';
    end if;
    if nullif(btrim(new.source_name), '') is null then
      raise exception 'A source name is required before publication.';
    end if;
    if new.rights_status <> 'original' and
       (new.source_url is null or new.source_url !~* '^https?://') then
      raise exception 'Non-original questions require a valid source or permission evidence URL.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists exam_questions_quality_guard on public.exam_questions;
create trigger exam_questions_quality_guard
before insert or update on public.exam_questions
for each row execute function public.enforce_exam_question_quality();
