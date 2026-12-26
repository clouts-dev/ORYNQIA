-- Applied to Supabase project mekiuquhbnorwigijsqa.
-- Prevent unverified, incomplete, or uncleared exam questions from being published.
-- Existing published records that did not satisfy the release checks were unpublished.

create or replace function public.enforce_exam_question_publication_quality()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.is_published then
    if new.verification_status is distinct from 'approved' then raise exception 'Question requires approved verification.' using errcode = '23514'; end if;
    if new.rights_status not in ('licensed','permission_granted','original','public_domain') then raise exception 'Question reuse rights are not cleared.' using errcode = '23514'; end if;
    if nullif(btrim(new.source_name), '') is null then raise exception 'Question source is required.' using errcode = '23514'; end if;
    if new.rights_status <> 'original' and nullif(btrim(new.source_url), '') is null then raise exception 'Source or permission evidence URL is required.' using errcode = '23514'; end if;
    if nullif(btrim(new.question_text), '') is null or nullif(btrim(new.explanation), '') is null then raise exception 'Question text and explanation are required.' using errcode = '23514'; end if;
    if upper(coalesce(new.correct_option, '')) not in ('A','B','C','D','E') then raise exception 'A valid correct option is required.' using errcode = '23514'; end if;
    if (upper(new.correct_option)='A' and nullif(btrim(new.option_a),'') is null) or (upper(new.correct_option)='B' and nullif(btrim(new.option_b),'') is null) or (upper(new.correct_option)='C' and nullif(btrim(new.option_c),'') is null) or (upper(new.correct_option)='D' and nullif(btrim(new.option_d),'') is null) or (upper(new.correct_option)='E' and nullif(btrim(new.option_e),'') is null) then raise exception 'The selected correct option has no option text.' using errcode = '23514'; end if;
    if new.verified_by is null or new.verified_at is null then raise exception 'Reviewer identity and approval time are required.' using errcode = '23514'; end if;
  end if;
  return new;
end;
$function$;

revoke all on function public.enforce_exam_question_publication_quality() from public, anon, authenticated;

drop trigger if exists exam_question_publication_quality_guard on public.exam_questions;
create trigger exam_question_publication_quality_guard
before insert or update of is_published, verification_status, rights_status, source_name, source_url, question_text, explanation, correct_option, option_a, option_b, option_c, option_d, option_e, verified_by, verified_at
on public.exam_questions
for each row execute function public.enforce_exam_question_publication_quality();

update public.exam_questions
set is_published = false, updated_at = now()
where is_published = true
  and not (
    verification_status = 'approved'
    and rights_status in ('licensed','permission_granted','original','public_domain')
    and nullif(btrim(source_name),'') is not null
    and (rights_status='original' or nullif(btrim(source_url),'') is not null)
    and nullif(btrim(question_text),'') is not null
    and nullif(btrim(explanation),'') is not null
    and upper(coalesce(correct_option,'')) in ('A','B','C','D','E')
    and ((upper(correct_option)='A' and nullif(btrim(option_a),'') is not null) or (upper(correct_option)='B' and nullif(btrim(option_b),'') is not null) or (upper(correct_option)='C' and nullif(btrim(option_c),'') is not null) or (upper(correct_option)='D' and nullif(btrim(option_d),'') is not null) or (upper(correct_option)='E' and nullif(btrim(option_e),'') is not null))
    and verified_by is not null
    and verified_at is not null
  );
