-- ORYNQIA examination catalogue expansion
-- Applied to Supabase as migration 20261226164003.
-- Catalogue entries describe exam scope; they do not imply that question sets exist.
create table if not exists public.exam_catalogue (
  id uuid primary key default gen_random_uuid(),
  exam_name text not null unique,
  category text not null check (category in ('school','admission','international','professional','recruitment','public_service','health')),
  description text not null,
  subjects text[] not null default '{}',
  format text not null default 'varies',
  duration_minutes integer,
  content_status text not null default 'catalogue_only'
    check (content_status in ('catalogue_only','questions_in_review','practice_available','verified_archive')),
  official_url text,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.exam_catalogue enable row level security;
drop policy if exists "Public read active exam catalogue" on public.exam_catalogue;
create policy "Public read active exam catalogue"
  on public.exam_catalogue for select to anon, authenticated using (is_active = true);

alter table public.exam_questions drop constraint if exists exam_questions_exam_check;
alter table public.exam_questions add constraint exam_questions_exam_check check (exam = any (array[
 'JAMB UTME','WAEC','NECO','NABTEB','GCE','Post-UTME','SAT','TOEFL',
 'WAEC GCE','NECO GCE','Common Entrance','BECE','Junior WAEC','NCEE','IJMB','JUPEB',
 'ACT','IELTS','GRE','GMAT','PTE Academic','ICAN','ACCA','ATSWA','CIPM','CIBN',
 'Chartered Institute of Taxation','TRCN','Nursing Council','Nursing and Midwifery Council of Nigeria',
 'Nursing Entrance','Midwifery','Pharmacy','Pharmacy Council of Nigeria','Medical Laboratory Science',
 'Nigerian Law School','Civil and Public Service Exams',
 'Federal Civil Service Commission Recruitment Examination','Federal Civil Service','State Civil Service',
 'Police Recruitment','Nigerian Army','Nigerian Army Recruitment Exam','Nigerian Navy','Nigerian Air Force',
 'Immigration Service','Customs Service','FRSC Recruitment','Federal Fire Service','General Aptitude Test',
 'National Defence Academy','Nigerian Defence Academy','FAAN Promotional Exam','Federal Teachers Scheme',
 'ICPC Recruitment Examination','INEC Recruitment Examination','N-Power','NDLEA Recruitment Examination',
 'Chartered Insurance Institute of Nigeria','Public Service Rules',
 'Federal Road Safety Corps Recruitment Exam'
]));

insert into public.exam_catalogue
(exam_name,category,description,subjects,format,duration_minutes,content_status,official_url,sort_order)
values
('JAMB UTME','admission','Unified Tertiary Matriculation Examination for admission into Nigerian tertiary institutions.',array['Use of English','Mathematics','Biology','Chemistry','Physics','Economics','Government','Literature-in-English'], 'CBT',120,'practice_available','https://www.jamb.gov.ng/',1),
('WAEC','school','West African Senior School Certificate Examination.',array['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government'], 'Objective and theory',180,'questions_in_review','https://www.waecnigeria.org/',2),
('NECO','school','National Examinations Council Senior School Certificate Examination.',array['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government'], 'Objective and theory',180,'questions_in_review','https://neco.gov.ng/',3),
('NABTEB','school','National Business and Technical Examinations Board examinations.',array['English Language','Mathematics','Technical Drawing','Basic Electricity'], 'Objective, theory and practical',180,'catalogue_only','https://nabteb.gov.ng/',4),
('GCE','school','General Certificate of Education examinations for private candidates.',array['English Language','Mathematics','Biology','Chemistry','Physics','Economics'], 'Objective and theory',180,'questions_in_review','https://www.waecnigeria.org/',5),
('WAEC GCE','school','WAEC private-candidate examination.',array['English Language','Mathematics','Biology','Chemistry','Physics'], 'Objective and theory',180,'catalogue_only','https://www.waecnigeria.org/',6),
('NECO GCE','school','NECO external Senior School Certificate Examination.',array['English Language','Mathematics','Biology','Chemistry','Physics'], 'Objective and theory',180,'catalogue_only','https://neco.gov.ng/',7),
('Post-UTME','admission','Institution-specific post-UTME screening tests. Format and subjects vary by institution.',array['English Language','Mathematics','Biology','Chemistry','Physics','General Paper'], 'Varies by institution',60,'catalogue_only',null,8),
('Common Entrance','admission','Common entrance examinations for entry into secondary schools.',array['English Language','Mathematics','Quantitative Reasoning','Verbal Reasoning','General Studies'], 'Objective',120,'catalogue_only',null,9),
('BECE','school','Basic Education Certificate Examination for junior secondary school learners.',array['English Studies','Mathematics','Basic Science','Basic Technology','Social Studies'], 'Objective and theory',120,'catalogue_only','https://neco.gov.ng/',10),
('Junior WAEC','school','Junior secondary school certificate examination preparation.',array['English Studies','Mathematics','Basic Science','Basic Technology','Social Studies'], 'Objective and theory',120,'catalogue_only','https://www.waecnigeria.org/',11),
('NCEE','admission','National Common Entrance Examination for admission into Federal Unity Colleges.',array['English Studies','Mathematics','Quantitative Reasoning','Verbal Reasoning','General Paper'], 'Objective',150,'catalogue_only','https://neco.gov.ng/',12),
('IJMB','admission','Interim Joint Matriculation Board advanced-level programme examinations.',array['Biology','Chemistry','Physics','Mathematics','Economics'], 'Objective and theory',180,'catalogue_only',null,13),
('JUPEB','admission','Joint Universities Preliminary Examinations Board programme examinations.',array['Biology','Chemistry','Physics','Mathematics','Economics'], 'Objective and theory',180,'catalogue_only','https://jupeb.edu.ng/',14),
('SAT','international','College admission test used by universities internationally.',array['Reading and Writing','Mathematics'], 'Digital',134,'catalogue_only','https://satsuite.collegeboard.org/',15),
('ACT','international','International college admission test.',array['English','Mathematics','Reading','Science'], 'Digital or paper',125,'catalogue_only','https://www.act.org/',16),
('IELTS','international','International English language proficiency test.',array['Listening','Reading','Writing','Speaking'], 'Computer or paper',165,'catalogue_only','https://ielts.org/',17),
('TOEFL','international','English language proficiency test for study and other purposes.',array['Reading','Listening','Speaking','Writing'], 'Computer-based',120,'catalogue_only','https://www.ets.org/toefl.html',18),
('GRE','international','Graduate Record Examination for graduate admissions.',array['Verbal Reasoning','Quantitative Reasoning','Analytical Writing'], 'Computer-based',120,'catalogue_only','https://www.ets.org/gre.html',19),
('GMAT','international','Graduate Management Admission Test.',array['Quantitative Reasoning','Verbal Reasoning','Data Insights'], 'Computer-based',135,'catalogue_only','https://www.mba.com/exams/gmat-exam',20),
('PTE Academic','international','Pearson Test of English Academic.',array['Speaking and Writing','Reading','Listening'], 'Computer-based',120,'catalogue_only','https://www.pearsonpte.com/',21),
('ICAN','professional','Institute of Chartered Accountants of Nigeria professional examinations.',array['Accounting','Audit and Assurance','Taxation','Financial Reporting','Business Law'], 'Computer-based and written',180,'catalogue_only','https://icanig.org/',22),
('ACCA','professional','Association of Chartered Certified Accountants qualification examinations.',array['Applied Knowledge','Applied Skills','Strategic Professional'], 'Computer-based and written',180,'catalogue_only','https://www.accaglobal.com/',23),
('ATSWA','professional','Accounting Technicians Scheme West Africa examinations.',array['Financial Accounting','Business Law','Economics','Cost Accounting'], 'Objective and written',180,'catalogue_only',null,24),
('CIIN','professional','Chartered Insurance Institute of Nigeria professional examinations.',array['Insurance','Risk Management','Claims','Underwriting','Business Law'], 'Varies',180,'catalogue_only','https://ciinigeria.org/',25),
('CIPM','professional','Chartered Institute of Personnel Management professional examinations.',array['Human Resource Management','Employment Law','Organisational Behaviour'], 'Varies',180,'catalogue_only',null,26),
('CIBN','professional','Chartered Institute of Bankers of Nigeria examinations.',array['Banking','Finance','Risk Management','Economics'], 'Varies',180,'catalogue_only','https://www.cibng.org/',27),
('TRCN','professional','Teachers Registration Council of Nigeria professional qualifying examination.',array['Professional Education','Teaching Methods','Educational Psychology','Assessment'], 'CBT',120,'catalogue_only','https://trcn.gov.ng/',28),
('Nursing and Midwifery Council of Nigeria','health','Professional qualifying examinations for nursing and midwifery registration.',array['Nursing Practice','Medical Sciences','Pharmacology','Community Health','Ethics'], 'Objective and clinical',180,'catalogue_only','https://nmcn.gov.ng/',29),
('Pharmacy Council of Nigeria','health','Pharmacy pre-registration and professional assessment examinations.',array['Pharmaceutics','Pharmacology','Pharmaceutical Chemistry','Pharmacy Practice'], 'CBT',120,'catalogue_only','https://pcn.gov.ng/',30),
('Nigerian Law School','professional','Bar final examination for eligible law graduates.',array['Civil Litigation','Criminal Litigation','Corporate Law Practice','Property Law Practice','Professional Ethics'], 'Written and practical',300,'catalogue_only','https://www.nigerianlawschool.edu.ng/',31),
('Civil and Public Service Exams','public_service','General civil and public service recruitment and promotion assessments.',array['English Language','Mathematics','Current Affairs','Logical Reasoning','Public Service Rules'], 'CBT',60,'catalogue_only',null,32),
('Federal Civil Service Commission Recruitment Examination','recruitment','Federal civil service recruitment aptitude assessments.',array['English Language','Mathematics','Current Affairs','Logical Reasoning','Public Service Rules'], 'CBT',60,'catalogue_only','https://www.fedcivilservice.gov.ng/',33),
('Federal Road Safety Corps Recruitment Exam','recruitment','FRSC recruitment aptitude assessments.',array['English Language','Mathematics','Current Affairs','Road Safety','Logical Reasoning'], 'CBT',60,'catalogue_only','https://frsc.gov.ng/',34),
('Federal Teachers Scheme','recruitment','Teacher recruitment and assessment preparation.',array['English Language','Mathematics','Teaching Aptitude','General Knowledge'], 'CBT',60,'catalogue_only',null,35),
('FAAN Promotional Exam','public_service','Promotion assessment preparation for aviation-sector public service roles.',array['English Language','Numerical Reasoning','Current Affairs','Role-specific Knowledge'], 'CBT',60,'catalogue_only','https://faan.gov.ng/',36),
('ICPC Recruitment Examination','recruitment','Recruitment aptitude assessment preparation for anti-corruption agency roles.',array['English Language','Mathematics','Current Affairs','Logical Reasoning'], 'CBT',60,'catalogue_only','https://icpc.gov.ng/',37),
('INEC Recruitment Examination','recruitment','Recruitment assessment preparation for electoral administration roles.',array['English Language','Mathematics','Civic Education','Current Affairs','Logical Reasoning'], 'CBT',60,'catalogue_only','https://inecnigeria.org/',38),
('N-Power','recruitment','Assessment preparation for public employment and skills programme opportunities.',array['English Language','Mathematics','Digital Literacy','General Knowledge'], 'CBT',60,'catalogue_only',null,39),
('NDLEA Recruitment Examination','recruitment','Recruitment aptitude assessment preparation for NDLEA roles.',array['English Language','Mathematics','Current Affairs','Logical Reasoning'], 'CBT',60,'catalogue_only','https://ndlea.gov.ng/',40),
('Nigerian Army Recruitment Exam','recruitment','Aptitude assessment preparation for Nigerian Army recruitment.',array['English Language','Mathematics','Current Affairs','General Knowledge','Logical Reasoning'], 'CBT',60,'catalogue_only','https://army.mil.ng/',41),
('Nigerian Defence Academy','admission','NDA entrance examination preparation.',array['English Language','Mathematics','Physics','Chemistry','Biology','General Knowledge'], 'CBT',180,'catalogue_only','https://nda.edu.ng/',42),
('Nigerian Navy','recruitment','Nigerian Navy recruitment aptitude assessment preparation.',array['English Language','Mathematics','Current Affairs','General Knowledge'], 'CBT',60,'catalogue_only','https://navy.mil.ng/',43),
('Nigerian Air Force','recruitment','Nigerian Air Force recruitment aptitude assessment preparation.',array['English Language','Mathematics','Current Affairs','General Knowledge'], 'CBT',60,'catalogue_only','https://airforce.mil.ng/',44),
('Public Service Rules','public_service','Study and assessment preparation on Nigeria public service rules and procedures.',array['Public Service Rules','Administration','Ethics','Current Affairs'], 'Objective',60,'catalogue_only',null,45)
on conflict (exam_name) do nothing;
