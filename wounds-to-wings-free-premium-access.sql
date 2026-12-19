-- ORYNQIA: Wounds to Wings free-preview and Premium access.
-- Free tier: first 10 published original practice questions.
-- Premium tier: all published, rights-cleared questions in this prescribed-text set.
alter table public.exam_questions
  add column if not exists access_level text not null default 'premium'
  check (access_level in ('free','premium'));

with ranked as (
  select id, row_number() over (order by id) as rn
  from public.exam_questions
  where exam = 'JAMB UTME'
    and year = 2027
    and subject = 'Literature-in-English'
    and source_name like 'Wounds to Wings%'
)
update public.exam_questions q
set access_level = case when ranked.rn <= 10 then 'free' else 'premium' end
from ranked
where q.id = ranked.id;

drop policy if exists "Students read published cleared questions" on public.exam_questions;
create policy "Students read published cleared questions"
on public.exam_questions for select to anon, authenticated
using (
  is_published = true
  and rights_status in ('licensed','permission_granted','original','public_domain')
  and (
    access_level = 'free'
    or exists (
      select 1 from public.subscriptions s
      where s.user_id = (select auth.uid())
        and s.status = 'active'
        and (s.ends_at is null or s.ends_at > now())
    )
  )
);
