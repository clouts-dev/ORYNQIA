-- Durable, idempotent client-generated identifiers for CBT attempts queued offline.
alter table public.practice_attempts
  add column if not exists client_attempt_id uuid;

create unique index if not exists practice_attempts_user_client_attempt_uidx
  on public.practice_attempts(user_id, client_attempt_id)
  where client_attempt_id is not null;

-- This trigger runs alphabetically before enforce_question_allowance_on_attempt.
-- Returning NULL for an already-synced client ID prevents duplicate quota charges.
create or replace function private.skip_duplicate_practice_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.client_attempt_id is null then
    return new;
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(new.user_id::text || ':' || new.client_attempt_id::text, 318921)
  );

  if exists (
    select 1
    from public.practice_attempts p
    where p.user_id = new.user_id
      and p.client_attempt_id = new.client_attempt_id
  ) then
    return null;
  end if;

  return new;
end;
$$;

revoke all on function private.skip_duplicate_practice_attempt() from public, anon, authenticated;

drop trigger if exists a_skip_duplicate_practice_attempt on public.practice_attempts;
create trigger a_skip_duplicate_practice_attempt
before insert on public.practice_attempts
for each row execute function private.skip_duplicate_practice_attempt();
