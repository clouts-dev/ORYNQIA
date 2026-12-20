-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-20.
-- Preserve existing policy semantics while avoiding per-row auth.uid() evaluation.
ALTER POLICY "Users can read own payments" ON public.payments
  USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can read own subscriptions" ON public.subscriptions
  USING ((select auth.uid()) = user_id);
ALTER POLICY "admins add internal notes" ON public.support_replies
  WITH CHECK (sender_id = (select auth.uid()) AND sender_role = 'admin' AND is_internal = true AND (select private.is_admin()));
ALTER POLICY "ticket participants add replies" ON public.support_replies
  WITH CHECK (
    sender_id = (select auth.uid()) AND is_internal = false
    AND (
      (sender_role = 'student' AND EXISTS (
        SELECT 1 FROM public.support_tickets t
        WHERE t.id = support_replies.ticket_id AND t.user_id = (select auth.uid())
      ))
      OR (sender_role = 'admin' AND (select private.is_admin()))
    )
  );
ALTER POLICY "ticket participants view replies" ON public.support_replies
  USING (
    (is_internal = false AND (
      EXISTS (SELECT 1 FROM public.support_tickets t
        WHERE t.id = support_replies.ticket_id AND t.user_id = (select auth.uid()))
      OR (select private.is_admin())
    )) OR (select private.is_admin())
  );
ALTER POLICY "users and admins view support tickets" ON public.support_tickets
  USING (user_id = (select auth.uid()) OR (select private.is_admin()));
ALTER POLICY "users create own support tickets" ON public.support_tickets
  WITH CHECK (user_id = (select auth.uid()));
