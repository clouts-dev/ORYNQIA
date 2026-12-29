drop policy if exists "Students read available materials" on public.study_materials;
create policy "Students read available materials"
on public.study_materials
for select
to public
using (
  published = true
  and (
    is_premium = false
    or (select public.has_active_question_membership())
  )
);

drop policy if exists "published chapters or admin access" on public.textbook_chapters;
create policy "published chapters or admin access"
on public.textbook_chapters
for select
to public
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