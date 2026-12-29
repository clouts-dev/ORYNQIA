-- One administrator-only ALL policy already governs every operation on the raw question bank.
-- Remove overlapping admin policies to avoid redundant permissive policy evaluation.
drop policy if exists "admins read exam questions" on public.exam_questions;
drop policy if exists "admins insert exam questions" on public.exam_questions;
drop policy if exists "admins update exam questions" on public.exam_questions;
drop policy if exists "admins delete exam questions" on public.exam_questions;
