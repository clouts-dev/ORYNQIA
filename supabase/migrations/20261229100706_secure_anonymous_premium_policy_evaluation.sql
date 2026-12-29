grant execute on function public.has_active_question_membership() to anon;

drop policy if exists "published chapters or admin access" on public.textbook_chapters;
create policy "published chapters or admin access"
on public.textbook_chapters
for select
to authenticated
using (
  (select private.is_admin())
  or exists (
    select 1
    from public.orynqia_textbooks b
    where b.id = textbook_chapters.textbook_id
      and b.publication_status = 'published'
      and (
        b.premium_only = false
        or (select public.has_active_question_membership())
      )
  )
);