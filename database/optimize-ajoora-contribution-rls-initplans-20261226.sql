-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-26.
-- Wrap auth.uid() in scalar subqueries so Postgres can evaluate it once per
-- statement instead of once per candidate row, preserving the existing policy
-- ownership and circle-membership conditions.
ALTER POLICY "Ajoora users and circle members read contributions"
ON public.ajoora_contributions
USING ((user_id = (select auth.uid())) OR ((circle_id IS NOT NULL) AND public.ajoora_is_circle_member(circle_id)));
ALTER POLICY "Ajoora members record their own contributions"
ON public.ajoora_contributions
WITH CHECK (
  (user_id = (select auth.uid())) AND (status = 'self_reported'::text)
  AND (
    ((goal_id IS NOT NULL) AND EXISTS (
      SELECT 1 FROM public.ajoora_goals g
      WHERE g.id = ajoora_contributions.goal_id AND g.user_id = (select auth.uid())
    ))
    OR ((circle_id IS NOT NULL) AND public.ajoora_is_circle_member(circle_id))
  )
);
ALTER POLICY "Ajoora users delete their own unverified contributions"
ON public.ajoora_contributions
USING ((user_id = (select auth.uid())) AND (status = 'self_reported'::text));
ALTER POLICY "Ajoora users edit their own unverified contributions"
ON public.ajoora_contributions
USING ((user_id = (select auth.uid())) AND (status = 'self_reported'::text))
WITH CHECK (
  (user_id = (select auth.uid())) AND (status = 'self_reported'::text)
  AND (
    ((goal_id IS NOT NULL) AND EXISTS (
      SELECT 1 FROM public.ajoora_goals g
      WHERE g.id = ajoora_contributions.goal_id AND g.user_id = (select auth.uid())
    ))
    OR ((circle_id IS NOT NULL) AND public.ajoora_is_circle_member(circle_id))
  )
);
ALTER POLICY "Ajoora organisers create payout schedules"
ON public.ajoora_circle_payout_schedules
WITH CHECK (
  (created_by = (select auth.uid()))
  AND public.ajoora_is_circle_organiser(circle_id)
  AND public.ajoora_is_circle_member(circle_id)
  AND EXISTS (
    SELECT 1 FROM public.ajoora_circle_members m
    WHERE m.circle_id = ajoora_circle_payout_schedules.circle_id
      AND m.user_id = ajoora_circle_payout_schedules.recipient_user_id
  )
);
