-- AJOORA contribution tracking and payout planning.
-- All user-entered contribution records remain self-reported; this does not move or verify funds.
alter table public.ajoora_goals
  add column if not exists target_frequency text not null default 'monthly',
  add column if not exists planned_contribution numeric(14,2);
alter table public.ajoora_goals drop constraint if exists ajoora_goals_target_frequency_check;
alter table public.ajoora_goals add constraint ajoora_goals_target_frequency_check check (target_frequency in ('daily','weekly','monthly'));
alter table public.ajoora_circles drop constraint if exists ajoora_circles_frequency_check;
alter table public.ajoora_circles add constraint ajoora_circles_frequency_check check (frequency in ('daily','weekly','monthly'));

create or replace function public.ajoora_is_circle_member(p_circle_id uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.ajoora_circle_members m where m.circle_id=p_circle_id and m.user_id=auth.uid()); $$;
create or replace function public.ajoora_is_circle_organiser(p_circle_id uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.ajoora_circle_members m where m.circle_id=p_circle_id and m.user_id=auth.uid() and m.role='organiser')
or exists(select 1 from public.ajoora_circles c where c.id=p_circle_id and c.owner_id=auth.uid()); $$;
revoke all on function public.ajoora_is_circle_member(uuid) from public;
revoke all on function public.ajoora_is_circle_organiser(uuid) from public;
grant execute on function public.ajoora_is_circle_member(uuid) to authenticated;
grant execute on function public.ajoora_is_circle_organiser(uuid) to authenticated;

drop policy if exists "Ajoora members can view circle membership" on public.ajoora_circle_members;
create policy "Ajoora members can view circle membership" on public.ajoora_circle_members
for select to authenticated using (public.ajoora_is_circle_member(circle_id));

create table if not exists public.ajoora_contributions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 goal_id uuid references public.ajoora_goals(id) on delete cascade,
 circle_id uuid references public.ajoora_circles(id) on delete cascade,
 amount numeric(14,2) not null check(amount>0),
 contribution_date date not null default current_date,
 note text,
 status text not null default 'self_reported' check(status in ('self_reported','verified','reversed')),
 created_at timestamptz not null default now(),
 constraint ajoora_contribution_target_check check((goal_id is not null and circle_id is null) or (goal_id is null and circle_id is not null))
);
create index if not exists ajoora_contributions_user_date_idx on public.ajoora_contributions(user_id,contribution_date desc);
create index if not exists ajoora_contributions_circle_date_idx on public.ajoora_contributions(circle_id,contribution_date desc) where circle_id is not null;
create index if not exists ajoora_contributions_goal_date_idx on public.ajoora_contributions(goal_id,contribution_date desc) where goal_id is not null;
alter table public.ajoora_contributions enable row level security;
grant select,insert,update,delete on public.ajoora_contributions to authenticated;
drop policy if exists "Ajoora users and circle members read contributions" on public.ajoora_contributions;
create policy "Ajoora users and circle members read contributions" on public.ajoora_contributions
for select to authenticated using(user_id=auth.uid() or (circle_id is not null and public.ajoora_is_circle_member(circle_id)));
drop policy if exists "Ajoora members record their own contributions" on public.ajoora_contributions;
create policy "Ajoora members record their own contributions" on public.ajoora_contributions
for insert to authenticated with check(user_id=auth.uid() and status='self_reported' and (
 (goal_id is not null and exists(select 1 from public.ajoora_goals g where g.id=goal_id and g.user_id=auth.uid()))
 or (circle_id is not null and public.ajoora_is_circle_member(circle_id))
));
drop policy if exists "Ajoora users edit their own unverified contributions" on public.ajoora_contributions;
create policy "Ajoora users edit their own unverified contributions" on public.ajoora_contributions
for update to authenticated using(user_id=auth.uid() and status='self_reported')
with check(user_id=auth.uid() and status='self_reported' and (
 (goal_id is not null and exists(select 1 from public.ajoora_goals g where g.id=goal_id and g.user_id=auth.uid()))
 or (circle_id is not null and public.ajoora_is_circle_member(circle_id))
));
drop policy if exists "Ajoora users delete their own unverified contributions" on public.ajoora_contributions;
create policy "Ajoora users delete their own unverified contributions" on public.ajoora_contributions
for delete to authenticated using(user_id=auth.uid() and status='self_reported');

create table if not exists public.ajoora_circle_payout_schedules (
 id uuid primary key default gen_random_uuid(),
 circle_id uuid not null references public.ajoora_circles(id) on delete cascade,
 recipient_user_id uuid not null references auth.users(id) on delete restrict,
 scheduled_date date not null,
 amount numeric(14,2) not null check(amount>0),
 sequence_no integer not null check(sequence_no>0),
 status text not null default 'planned' check(status in ('planned','self_reported_complete','cancelled')),
 note text,
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 unique(circle_id,sequence_no),
 unique(circle_id,recipient_user_id,scheduled_date)
);
create index if not exists ajoora_circle_payout_schedule_idx on public.ajoora_circle_payout_schedules(circle_id,sequence_no);
alter table public.ajoora_circle_payout_schedules enable row level security;
grant select,insert,update,delete on public.ajoora_circle_payout_schedules to authenticated;
drop policy if exists "Ajoora circle members view payout schedules" on public.ajoora_circle_payout_schedules;
create policy "Ajoora circle members view payout schedules" on public.ajoora_circle_payout_schedules
for select to authenticated using(public.ajoora_is_circle_member(circle_id));
drop policy if exists "Ajoora organisers create payout schedules" on public.ajoora_circle_payout_schedules;
create policy "Ajoora organisers create payout schedules" on public.ajoora_circle_payout_schedules
for insert to authenticated with check(created_by=auth.uid() and public.ajoora_is_circle_organiser(circle_id)
and public.ajoora_is_circle_member(circle_id) and exists(select 1 from public.ajoora_circle_members m where m.circle_id=circle_id and m.user_id=recipient_user_id));
drop policy if exists "Ajoora organisers update payout schedules" on public.ajoora_circle_payout_schedules;
create policy "Ajoora organisers update payout schedules" on public.ajoora_circle_payout_schedules
for update to authenticated using(public.ajoora_is_circle_organiser(circle_id))
with check(public.ajoora_is_circle_organiser(circle_id) and exists(select 1 from public.ajoora_circle_members m where m.circle_id=circle_id and m.user_id=recipient_user_id));
drop policy if exists "Ajoora organisers delete payout schedules" on public.ajoora_circle_payout_schedules;
create policy "Ajoora organisers delete payout schedules" on public.ajoora_circle_payout_schedules
for delete to authenticated using(public.ajoora_is_circle_organiser(circle_id));
