-- ORYNQIA: publish the 2027 JAMB Literature prescribed text as a PREMIUM-only download.
-- First upload Wounds-to-Wings-PDF.pdf into the PRIVATE study-pdfs bucket
-- at the exact object path: jamb-2027/Wounds-to-Wings-PDF.pdf
-- Then run this script in Supabase SQL Editor.
-- Access is restricted by the existing study_materials and storage.objects RLS policies.
insert into public.study_materials
(title, exam, subject, year, file_path, is_premium, published)
values
('Wounds to Wings — JAMB Literature-in-English 2027 prescribed text',
 'JAMB UTME',
 'Literature-in-English',
 2027,
 'jamb-2027/Wounds-to-Wings-PDF.pdf',
 true,
 true)
on conflict do nothing;
