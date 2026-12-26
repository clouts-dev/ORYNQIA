-- Admin-only, append-only audit history for exam question lifecycle changes.
create table if not exists public.exam_question_review_audit (
  id bigint generated always as identity primary key,
  question_id uuid,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  actor_id uuid,
  exam text,
  year integer,
  subject text,
  old_verification_status text,
  new_verification_status text,
  old_rights_status text,
  new_rights_status text,
  old_is_published boolean,
  new_is_published boolean,
  old_verification_notes text,
  new_verification_notes text,
  changed_at timestamptz not null default now(),
  changed_fields text[] not null default '{}'
);
create index if not exists exam_question_review_audit_changed_at_idx on public.exam_question_review_audit (changed_at desc);
create index if not exists exam_question_review_audit_question_idx on public.exam_question_review_audit (question_id, changed_at desc);
alter table public.exam_question_review_audit enable row level security;
revoke all on public.exam_question_review_audit from anon, authenticated;
grant select on public.exam_question_review_audit to authenticated;
drop policy if exists "admins read exam question review audit" on public.exam_question_review_audit;
create policy "admins read exam question review audit" on public.exam_question_review_audit for select to authenticated using ((select private.is_admin()));
create or replace function public.audit_exam_question_review()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare changed text[];
begin
 if tg_op = 'INSERT' then
  insert into public.exam_question_review_audit (question_id,action,actor_id,exam,year,subject,new_verification_status,new_rights_status,new_is_published,new_verification_notes,changed_fields)
  values (new.id,tg_op,auth.uid(),new.exam,new.year,new.subject,new.verification_status,new.rights_status,new.is_published,new.verification_notes,array['new_question']);
  return new;
 elsif tg_op = 'UPDATE' then
  select coalesce(array_agg(k order by k),'{}') into changed
  from jsonb_object_keys(to_jsonb(old)) as keys(k)
  where k <> 'updated_at' and (to_jsonb(old)->k) is distinct from (to_jsonb(new)->k);
  if cardinality(changed)>0 then
   insert into public.exam_question_review_audit (question_id,action,actor_id,exam,year,subject,old_verification_status,new_verification_status,old_rights_status,new_rights_status,old_is_published,new_is_published,old_verification_notes,new_verification_notes,changed_fields)
   values (new.id,tg_op,auth.uid(),new.exam,new.year,new.subject,old.verification_status,new.verification_status,old.rights_status,new.rights_status,old.is_published,new.is_published,old.verification_notes,new.verification_notes,changed);
  end if;
  return new;
 else
  insert into public.exam_question_review_audit (question_id,action,actor_id,exam,year,subject,old_verification_status,old_rights_status,old_is_published,old_verification_notes,changed_fields)
  values (old.id,tg_op,auth.uid(),old.exam,old.year,old.subject,old.verification_status,old.rights_status,old.is_published,old.verification_notes,array['deleted_question']);
  return old;
 end if;
end;
$$;
drop trigger if exists exam_questions_review_audit on public.exam_questions;
create trigger exam_questions_review_audit after insert or update or delete on public.exam_questions for each row execute function public.audit_exam_question_review();
