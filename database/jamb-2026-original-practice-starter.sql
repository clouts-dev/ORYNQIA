-- ORYNQIA JAMB UTME starter question bank
-- Original syllabus-aligned practice questions. NOT official JAMB past questions.
-- Import this file in Supabase SQL Editor. All rows are marked rights_status='original'.
begin;

insert into public.exam_questions
(exam, year, subject, topic, question_text, option_a, option_b, option_c, option_d, option_e, correct_option, explanation, source_name, rights_status, is_published)
values
-- USE OF ENGLISH
('JAMB UTME',2026,'Use of English','Grammar','Choose the option that best completes the sentence: Neither the principal nor the teachers _____ aware of the change.','is','was','are','has been',null,'C','With neither…nor, the verb agrees with the nearer subject. “Teachers” is plural, so “are” is correct.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Use of English','Vocabulary','Choose the word nearest in meaning to “meticulous”.','Careless','Thorough','Impatient','Ordinary',null,'B','Meticulous means showing great attention to detail; thorough is the closest option.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Use of English','Grammar','Choose the correctly punctuated sentence.','After the meeting, we went home.','After the meeting we, went home.','After, the meeting we went home.','After the meeting we went, home.',null,'A','The introductory phrase is followed by a comma; no other comma is needed.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Use of English','Concord','Each of the candidates _____ given an identity number.','were','have been','was','are',null,'C','“Each” is singular and takes a singular verb: “was”.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Use of English','Figures of speech','“The wind whispered through the trees” is an example of _____.','hyperbole','personification','irony','litotes',null,'B','The wind is given the human action of whispering, which is personification.','ORYNQIA Original Practice','original',true),

-- MATHEMATICS
('JAMB UTME',2026,'Mathematics','Algebra','Solve for x: 3x − 7 = 11.','4','5','6','7',null,'C','Add 7 to both sides: 3x = 18. Divide by 3 to obtain x = 6.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Mathematics','Percentages','A bag costs ₦8,000. Its price is reduced by 15%. What is the new price?','₦6,600','₦6,800','₦7,000','₦7,200',null,'B','15% of ₦8,000 is ₦1,200. New price = ₦8,000 − ₦1,200 = ₦6,800.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Mathematics','Geometry','The angles of a triangle are x, 2x and 3x. Find the largest angle.','60°','75°','90°','120°',null,'D','Angles in a triangle sum to 180°. Thus 6x = 180°, x = 30°, and the largest angle is 3x = 90°.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Mathematics','Indices','Evaluate 2³ × 2⁴.','32','64','128','256',null,'C','For powers with the same base, add the indices: 2³ × 2⁴ = 2⁷ = 128.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Mathematics','Statistics','Find the mean of 4, 6, 8, 10 and 12.','7','8','9','10',null,'B','The sum is 40 and there are 5 values. Mean = 40 ÷ 5 = 8.','ORYNQIA Original Practice','original',true),

-- BIOLOGY
('JAMB UTME',2026,'Biology','Cell biology','Which organelle is chiefly responsible for aerobic respiration in a typical plant cell?','Ribosome','Mitochondrion','Golgi apparatus','Vacuole',null,'B','Mitochondria are the main sites of aerobic respiration and ATP production in eukaryotic cells.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Biology','Nutrition','The green pigment that absorbs light energy for photosynthesis is _____.','Haemoglobin','Melanin','Chlorophyll','Keratin',null,'C','Chlorophyll in chloroplasts absorbs light energy used in photosynthesis.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Biology','Ecology','In a food chain, green plants are described as producers because they _____.','feed on herbivores','make organic food from inorganic substances','decompose dead organisms','obtain food from animals',null,'B','Green plants manufacture organic substances from carbon dioxide and water using light energy.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Biology','Genetics','If T represents the allele for tallness and t for shortness, which genotype is heterozygous?','TT','tt','Tt','T',null,'C','A heterozygous individual has two different alleles for a gene: Tt.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Biology','Transport','Which blood component is mainly responsible for transporting oxygen?','Platelets','White blood cells','Red blood cells','Plasma proteins',null,'C','Red blood cells contain haemoglobin, which binds and transports oxygen.','ORYNQIA Original Practice','original',true),

-- CHEMISTRY
('JAMB UTME',2026,'Chemistry','Atomic structure','The atomic number of an element is equal to the number of _____.','neutrons in its nucleus','protons in its nucleus','protons and neutrons','electrons and neutrons',null,'B','Atomic number is defined as the number of protons in the nucleus.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Chemistry','Acids and bases','Which of the following is a strong acid in aqueous solution?','Ethanoic acid','Carbonic acid','Hydrochloric acid','Citric acid',null,'C','Hydrochloric acid ionises almost completely in water, so it is classified as a strong acid.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Chemistry','Periodic table','Elements in the same group of the periodic table generally have the same number of _____.','occupied electron shells','neutrons','valence electrons','isotopes',null,'C','For main-group elements, members of a group have the same number of valence electrons.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Chemistry','Chemical bonding','The bond formed by transfer of electron(s) from one atom to another is _____.','covalent','metallic','ionic','hydrogen',null,'C','Ionic bonding involves electron transfer and electrostatic attraction between oppositely charged ions.','ORYNQIA Original Practice','original',true),
('JAMB UTME',2026,'Chemistry','Mole concept','How many moles are present in 18 g of water? (H=1, O=16)','0.5 mol','1.0 mol','1.5 mol','2.0 mol',null,'B','Molar mass of H₂O = 2(1) + 16 = 18 g mol⁻¹. Moles = 18/18 = 1.0 mol.','ORYNQIA Original Practice','original',true);

commit;
