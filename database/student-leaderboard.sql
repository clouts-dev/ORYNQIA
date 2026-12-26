-- ORYNQIA opt-in student leaderboard.
-- Only opted-in display names and aggregate points/test totals are returned by the RPC.
create table if not exists public.student_leaderboard_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 2 and 30),
 is_opted_in boolean not null default false,
 updated_at timestamptz not null default now()
);
alter table public.student_leaderboard_profiles enable row level security;
revoke all on table public.student_leaderboard_profiles from anon, authenticated;
grant select, insert, update, delete on table public.student_leaderboard_profiles to authenticated;
drop policy if exists "Students manage own leaderboard profile" on public.student_leaderboard_profiles;
create policy "Students manage own leaderboard profile" on public.student_leaderboard_profiles for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.get_student_leaderboard(p_limit integer default 20)
returns table(rank bigint, display_name text, points bigint, completed_tests bigint)
language plpgsql security definer set search_path = '' stable
as $function$
begin
 if auth.uid() is null then raise exception using errcode='42501', message='Authentication required'; end if;
 return query
 select row_number() over(order by sum(case when a.is_correct then 10 else 0 end) desc, count(distinct a.attempt_id) desc, p.display_name asc),
        p.display_name,
        coalesce(sum(case when a.is_correct then 10 else 0 end),0)::bigint,
        count(distinct a.attempt_id)::bigint
 from public.student_leaderboard_profiles p
 left join public.practice_attempt_answers a on a.user_id=p.user_id
 where p.is_opted_in=true
 group by p.user_id,p.display_name
 order by 3 desc,4 desc,p.display_name asc
 limit least(greatest(coalesce(p_limit,20),1),100);
end;
$function$;
revoke all on function public.get_student_leaderboard(integer) from public, anon;
grant execute on function public.get_student_leaderboard(integer) to authenticated;
