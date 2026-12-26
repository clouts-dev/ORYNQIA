-- Harden AJOORA payout schedule recipient membership checks.
-- Recipients must belong to the exact circle whose payout schedule is being edited.
drop policy if exists "Ajoora organisers create payout schedules" on public.ajoora_circle_payout_schedules;
drop policy if exists "Ajoora organisers update payout schedules" on public.ajoora_circle_payout_schedules;

create policy "Ajoora organisers create payout schedules"
on public.ajoora_circle_payout_schedules
for insert to authenticated
with check (
  created_by = auth.uid()
  and public.ajoora_is_circle_organiser(circle_id)
  and public.ajoora_is_circle_member(circle_id)
  and exists (
    select 1
    from public.ajoora_circle_members m
    where m.circle_id = ajoora_circle_payout_schedules.circle_id
      and m.user_id = ajoora_circle_payout_schedules.recipient_user_id
  )
);

create policy "Ajoora organisers update payout schedules"
on public.ajoora_circle_payout_schedules
for update to authenticated
using (
  public.ajoora_is_circle_organiser(circle_id)
)
with check (
  public.ajoora_is_circle_organiser(circle_id)
  and exists (
    select 1
    from public.ajoora_circle_members m
    where m.circle_id = ajoora_circle_payout_schedules.circle_id
      and m.user_id = ajoora_circle_payout_schedules.recipient_user_id
  )
);
