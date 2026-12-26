-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-26.
-- This function is a trigger handler, not a client-facing RPC. Trigger execution
-- does not require callers to hold EXECUTE on the trigger function.
ALTER FUNCTION public.audit_exam_question_review() SET search_path = '';
REVOKE ALL ON FUNCTION public.audit_exam_question_review() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.audit_exam_question_review() FROM anon, authenticated;
