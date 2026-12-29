create or replace function public.enforce_question_review_assignment()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or new.assigned_by is distinct from auth.uid() then
    raise exception 'The assigning administrator must match the signed-in user.';
  end if;
  if not private.is_admin() then
    raise exception 'Only administrators can manage question review assignments.';
  end if;
  if not exists (
    select 1 from public.user_roles
    where user_id = new.assigned_to and role = 'admin'
  ) then
    raise exception 'The assigned reviewer must have an active administrator role.';
  end if;
  if new.status = 'completed' and new.completed_at is null then
    new.completed_at := now();
  elsif new.status <> 'completed' then
    new.completed_at := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.enforce_question_review_assignment() from public, anon, authenticated;
drop trigger if exists question_review_assignment_guard on public.question_review_assignments;
create trigger question_review_assignment_guard
before insert or update on public.question_review_assignments
for each row execute function public.enforce_question_review_assignment();
