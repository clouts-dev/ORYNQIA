drop policy if exists "Students read available materials" on public.study_materials;
create policy "Students read available materials"
on public.study_materials
for select
to authenticated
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

drop policy if exists "Premium students and admins download authorised ORYNQIA PDFs" on storage.objects;
create policy "Premium students and admins download authorised ORYNQIA PDFs"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'study-pdfs'
  and (
    (select private.is_admin())
    or exists (
      select 1
      from public.study_materials m
      where m.file_path = objects.name
        and m.published = true
        and (
          m.is_premium = false
          or (select public.has_active_question_membership())
        )
    )
    or exists (
      select 1
      from public.orynqia_textbooks b
      where b.storage_path = objects.name
        and b.publication_status = 'published'
        and (
          b.premium_only = false
          or (select public.has_active_question_membership())
        )
    )
  )
);