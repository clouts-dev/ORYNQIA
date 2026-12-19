-- ORYNQIA: let signed-in students see published material listings.
-- Premium file access remains protected by the existing storage.objects RLS policy.
drop policy if exists "Students read available materials" on public.study_materials;
create policy "Students read available materials" on public.study_materials
for select to authenticated
using (published = true);
