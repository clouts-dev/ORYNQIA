-- ORYNQIA Play Zone: private score storage with authenticated RPC access.
create table if not exists public.student_game_scores (
 user_id uuid not null references auth.users(id) on delete cascade,
 game_key text not null check (game_key in ('word','math','quiz','memory','exam')),
 best_score integer not null default 0 check (best_score between 0 and 200),
 games_played integer not null default 0 check (games_played >= 0),
 updated_at timestamptz not null default now(),
 primary key (user_id, game_key)
);
alter table public.student_game_scores enable row level security;
revoke all on public.student_game_scores from anon, authenticated;

create or replace function public.submit_student_game_score(p_game_key text,p_score integer)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare v_user uuid := auth.uid(); v_best integer; v_count integer; v_max integer;
begin
 if v_user is null then raise exception 'Sign in required.'; end if;
 if p_game_key not in ('word','math','quiz','memory','exam') then raise exception 'Unknown game.'; end if;
 v_max := case p_game_key when 'math' then 100 when 'memory' then 160 else 80 end;
 if p_score is null or p_score < 0 or p_score > v_max then raise exception 'Invalid score.'; end if;
 insert into public.student_game_scores(user_id,game_key,best_score,games_played,updated_at)
 values(v_user,p_game_key,p_score,1,now())
 on conflict(user_id,game_key) do update
 set best_score=greatest(public.student_game_scores.best_score,excluded.best_score),
     games_played=public.student_game_scores.games_played+1,
     updated_at=now()
 returning best_score,games_played into v_best,v_count;
 return jsonb_build_object('best_score',v_best,'games_played',v_count);
end;
$function$;

create or replace function public.get_student_game_leaderboard(p_game_key text default 'all')
returns table(rank bigint,display_name text,game_key text,best_score integer,games_played integer)
language plpgsql security definer set search_path = ''
as $function$
begin
 if auth.uid() is null then raise exception 'Sign in required.'; end if;
 if p_game_key not in ('all','word','math','quiz','memory','exam') then raise exception 'Unknown game.'; end if;
 return query
 select row_number() over(order by sum(s.best_score) desc, sum(s.games_played) desc)::bigint,
        coalesce(nullif(left(max(coalesce(p.username,'')),24),''),'Learner'),
        case when p_game_key='all' then 'all' else p_game_key end,
        sum(s.best_score)::integer,
        sum(s.games_played)::integer
 from public.student_game_scores s
 left join public.profiles p on p.id=s.user_id
 where p_game_key='all' or s.game_key=p_game_key
 group by s.user_id
 order by sum(s.best_score) desc,sum(s.games_played) desc
 limit 20;
end;
$function$;

revoke all on function public.submit_student_game_score(text,integer) from public,anon;
grant execute on function public.submit_student_game_score(text,integer) to authenticated,service_role;
revoke all on function public.get_student_game_leaderboard(text) from public,anon;
grant execute on function public.get_student_game_leaderboard(text) to authenticated,service_role;