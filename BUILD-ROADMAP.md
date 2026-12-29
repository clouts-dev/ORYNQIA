# ORYNQIA — build notes

## Current live foundation
- Existing homepage is served by the Render static site.
- `cbt.html` is an interactive CBT prototype with exam setup, countdown timer, question navigation, answer selection, scoring, explanations and browser-local practice history.
- The five included questions are explicitly demonstration questions, not official past questions.

## Exam coverage
JAMB UTME, WAEC, NECO, GCE, Post-UTME, SAT and TOEFL.

## Question bank import
Use `question-bank-template.csv` to prepare verified questions. Required checks before publishing:
1. Verify exam, year, subject and answer against a reliable source.
2. Record source and rights/permission status.
3. Do not label generated practice material as official past questions.
4. Keep theory questions and non-MCQ formats in a structured format appropriate to the exam.

## Production work still required
The current Render service is a static site. Browser-local practice history is not secure student authentication and does not sync across devices. The following need a backend and credentials:
- Supabase Auth + Postgres (student accounts, question bank, attempts, subscriptions, admin roles)
- Server-side Paystack transaction initialization and webhook verification
- Secure admin question import and moderation
- Cloud-synced results, analytics, study plans and premium PDF entitlements
- AI tutor API with server-side key storage and usage limits
- PWA service worker, install flow and offline content packs
- Production testing, privacy policy, terms and backups

Never put Supabase service-role keys, Paystack secret keys, or AI provider keys in browser JavaScript or commit them to Git.


## Verified implementation update — 20 December 2026

### Student dashboard and ecosystem entry points
- **Role-aware dashboard deployed:** the main dashboard now reads the signed-in user's existing `user_roles` records and displays role labels plus only the matching vendor, tutor, courier and administrator workspace shortcuts. Entrepreneur workspace links adapt to approved entrepreneur role; general application links remain available. No duplicate role or profile tables were added.

- Added a visible ORYNQIA ecosystem hub to `dashboard.html` with links to Student Community, Study Groups, Student Q&A, CBT, Past Questions, CLOVEN AI, Ecosystem Directory and Account & Settings.
- Updated `ecosystem-dashboard.html` so Student Connect / ORYNQIA Social route to the live community centre; added direct Study Groups and Student Q&A links.
- Added `community.html`, authenticated through the existing Supabase session (no separate registration system).

### Student community — database and UI
- Added Supabase tables: `student_posts`, `post_comments`, `post_reactions`, `student_groups`, `group_memberships`, `group_posts`, `student_questions`, `student_answers`, `community_reports`.
- Enabled RLS on every new table and added ownership / membership policies.
- Community UI supports student feed posts, deleting own posts, helpful reactions, creating public/private/invite groups, joining/leaving public groups, group discussion posts, asking questions, submitting answers, viewing answers, and closing own questions.
- Group and Q&A sections have direct anchors: `community.html#groups` and `community.html#questions`.

### Verification
- Confirmed all nine new tables exist and have RLS enabled with policies.
- Checked JavaScript syntax in `dashboard.html`, `ecosystem-dashboard.html`, and `community.html`.
- The live deployment must still be checked after GitHub Pages completes its build.
- Supabase security scan still reports pre-existing warnings for `public.rls_auto_enable()` (SECURITY DEFINER callable by anon/authenticated) and leaked-password protection being disabled. These are flagged for a separate careful security review; no unrelated auth or payment behaviour was changed.

### Next implementation phases
1. Student profile directory, follow/friend requests, notifications, private messaging and moderation workflows.
2. Course catalogue, lesson enrolment, syllabus and admission directory.
3. Scholarship and news publishing workflows with admin moderation.
4. Store, marketplace, event calendar and research/project centre.
5. Admin dashboard, global search, PWA/offline sync, analytics and full security/performance test pass.

Do not mark any next-phase item complete until its database, access policies, UI and end-to-end behaviour are implemented and tested.


## Extended platform implementation update — 20 December 2026

### Student dashboard / navigation
- Applied the dark, near-black royal-blue dashboard theme based on the supplied top-bar and sidebar screenshots.
- Added student-facing entry points for the textbook library, campus market, vendor dashboard, tutor studio, courier dashboard, entrepreneur hub, referral hub, community, groups, Q&A and administrator console (admin link is role-gated).
- The dashboard already includes Account & Settings, theme selection, cookie consent (accept/reject/manage), profile details, email change, password change, session sign-out and preferences.
- Homepage campaign popup now includes a student opportunities slide linking to central sign-in/registration and the opportunities hub.

### Roles and permissions
- Added `user_roles` and a private-schema admin-check function.
- Verified the existing email-confirmed account `oluwafemoliboy@gmail.com` has the `admin` role. No password was created or changed.
- Added role application / approval flows for tutors, vendors, campus couriers and entrepreneurs. Administrator approval grants the relevant platform role.
- Added role-protected administrator dashboard and approval queues.

### Marketplace and campus earning
- Added `marketplace_products` and `marketplace_orders`; sellers submit listings and admins approve/reject them.
- Order records calculate 80% vendor amount and 20% ORYNQIA platform fee. Orders remain awaiting payment until a verified payment flow is connected.
- Added vendor dashboard.
- Added courier applications, availability and assigned-delivery dashboard; admins can dispatch verified-paid orders to approved available couriers.
- Added entrepreneur application hub for content creators, online teachers, affiliate marketers, digital service providers and other campus businesses.
- No multi-level recruitment commissions are activated. Referral links can be created, but attribution, verified-payment commissions, refunds and payouts are not yet connected. Any future commission plan should reward genuine direct customer purchases, not recruitment fees or endless downline recruitment.

### Virtual learning
- Added tutor course creation, lesson notes/video links, free-course enrolment and virtual-session scheduling.
- Added admin course approval.
- Added student virtual classroom page.
- Paid course checkout and video-hosting integration remain pending; paid courses are not falsely marked as paid or enrolled.

### Textbooks, formulas and past-question archives
- Added 80 planned textbook catalogue records across JAMB UTME, WAEC, NECO, NABTEB, GCE, Post-UTME, SAT and TOEFL subjects. Each has a 320-page target and remains in draft.
- Added chapter structure for detailed lessons, formulas, worked examples and practice questions.
- Added premium-only private Storage access for published textbook PDFs; administrators can upload PDFs and review/publish completed volumes.
- Added question-import tracking and a CSV importer that requires source and rights status; imported questions remain unpublished until admin review.
- Current verified question database remains 70 questions: 50 JAMB UTME records for 2026 and 20 for 2027. It does not yet contain the requested 2010–2025 archive.
- No 300-page textbooks have been completed or published yet. The 80 catalogue records are a production plan, not completed books.
- Created an original 11-question JAMB UTME 2026 sampler PDF in the ChatGPT conversation; it is not yet uploaded to the private ORYNQIA Storage bucket.

### New routes
- `/admin.html`
- `/opportunities.html`
- `/textbooks.html`
- `/learn.html`
- `/tutor-dashboard.html`
- `/vendor-dashboard.html`
- `/courier-dashboard.html`
- Existing `/services/shop.html` rebuilt as the campus market.

### Verification and outstanding work
- JavaScript syntax checks passed for the new and modified dashboard, admin, opportunities, marketplace, textbook, tutor and learning pages.
- Supabase RLS is enabled on all new tables and role-based access is enforced through policies.
- Marketplace payment processing, Paystack verification for orders, seller payouts, refund workflows, referral attribution and referral commission payouts are still pending.
- The Supabase security advisor continues to flag the pre-existing public SECURITY DEFINER function `public.rls_auto_enable()`, leaked-password protection disabled, and some existing policy/performance warnings. These require a dedicated review.
- GitHub Actions deployment was still queued at the latest check; production deployment and live end-to-end browser testing are not yet verified.


### Additional learning, referral and content-production update
- Added a student virtual classroom route and an approved-tutor studio for course submission, lesson creation and virtual session scheduling.
- Added dedicated vendor and campus courier dashboards; admin can assign verified-paid marketplace orders to approved available couriers.
- Added direct referral attribution through the authenticated `attach-referral` Edge Function. The signup/login return URL preserves referral codes and the student dashboard records attribution once per account.
- Extended the existing Premium Paystack verification and webhook functions to create idempotent pending commission records for direct referrals when the administrator activates a commission rate. Default programme state is disabled and 0%; no commission payout is enabled.
- Added a CSV question-import template and admin review flow. The question bank now lists only years with published records instead of implying every historical year is already available.
- Added NABTEB to the examination selector and question-bank examination constraint.
- Created two original downloadable revision resources in this conversation: the JAMB 2026 11-question original-practice sampler and a Maths/Physics/Chemistry formula quick-reference PDF. They have not yet been uploaded into the private ORYNQIA Storage bucket.
- Current textbook count remains 80 planned draft volumes; there are still zero published volumes and zero completed textbook chapters. Full 300+ page volumes remain a major content-production task.
- Marketplace payments and order commissions are not yet connected to Paystack. Referral commissions currently cover verified Premium subscription payments only; marketplace and course purchase commission handling remains pending.
- The latest GitHub Actions Pages build is running; deployment is not yet confirmed.


## Implementation record — 20 December 2026
### Completed in this pass
- Extended the existing student Account & Settings panel without replacing the existing ONE/Supabase sign-in flow.
- Added editable username, profile-picture HTTPS URL, phone, institution, study level and short bio fields to the existing profiles record.
- Added a case-insensitive unique username index.
- Added the account_preferences table with owner-only RLS for persistent study reminders, product updates, email notifications, marketing email and analytics-cookie preferences.
- Added a self-service JSON account-data export from the dashboard.
- Updated the student dashboard ecosystem grid so virtual classroom, scholarships/admissions, education news and global education search are visible alongside CBT, question bank, textbooks, community, groups, Q&A, shop, tutor, vendor, courier, entrepreneur, referral and admin links.
- Repaired two community RLS policy predicates: group discovery now checks the current user's membership against the actual group ID, and group-post creation now verifies active membership in the target group.
- Confirmed oluwafemoliboy@gmail.com already has the admin role in public.user_roles; no duplicate admin identity was created.
- Confirmed the dashboard JavaScript module parses successfully.
- Confirmed the Render static-site deployment for commit 6119eed2e25cbe811f2fd05f3e9ed2d2753e2287 reached live.

### Verified database snapshot
- Exam question rows: 70 total; JAMB 2010–2025: 0; JAMB 2026: 50; JAMB 2027: 20.
- Textbook catalogue: 80 planned volumes; published textbooks: 0; textbook chapters: 0.
- Student groups: 0; student posts: 1; student Q&A questions: 0.
- The homepage and student dashboard already include cookie-consent controls with Accept and Reject optional choices.

### Still pending — do not advertise as completed
- Import and rights-check genuine JAMB 2010–2025 source questions.
- Write, review and publish actual textbook chapters and complete PDF volumes; the 80 catalogue rows remain draft plans.
- Add real content records to groups, Q&A, classroom courses, scholarships, news and events.
- Complete Paystack marketplace/course checkout, vendor settlement, refunds and verified referral conversion commissions for every eligible paid product.
- Complete the broader central account settings, profile image upload/storage workflow, notification delivery and session/device management UI beyond the existing Supabase controls.
- Full end-to-end testing of student, tutor, vendor, courier, entrepreneur and admin workflows remains in progress.


## Security foundation implementation — 20 December 2026

### Completed in production database
- Applied migration `harden_public_trigger_function_execution`.
- Restricted execution of `public.rls_auto_enable()` and `public.touch_support_ticket_on_reply()` by revoking inherited/public execution from `PUBLIC`, `anon`, and `authenticated`.
- Set both functions' search path to `pg_catalog` to avoid resolving unqualified names through the exposed `public` schema.
- Kept the installed PostgreSQL event trigger `ensure_rls` and support-reply trigger `support_reply_touch_ticket` attached; their trigger-driven behavior is unchanged.
- Verified both functions now report `anon_exec=false` and `authenticated_exec=false`, with `search_path=pg_catalog`.

### Remaining security action
- Supabase security checks now report only leaked-password protection as a warning. Enable it in Supabase Dashboard → Authentication → Settings → Password Security. This project integration does not expose an Auth-settings write action, so it has not been changed automatically.
- Re-run the full security and performance checks after the Auth setting is enabled.

### Next engineering work
- Map and test existing profile, course, marketplace, payment, question-bank, support and social data flows before adding overlapping tables.
- Implement missing user-to-user connections, private messaging, notifications and moderation using the existing central Supabase identity.
- Continue replacing preview-only pages with database-backed workflows; do not count a page as complete until its authorization, data writes, empty/error states and end-to-end tests pass.

### Database policy performance optimisation — 20 December 2026
- Updated seven existing RLS policies across payments, subscriptions and support tickets/replies to wrap `auth.uid()` in a scalar subquery. This preserves each policy's ownership/admin checks while allowing PostgreSQL to evaluate the auth function once per statement rather than once per row.
- Re-ran Supabase issue checks. The `auth_rls_initplan` warning group is no longer present.
- Remaining findings: leaked-password protection is disabled in Auth settings; multiple-permissive-policy warnings remain across several established admin/user workflows. Those policies are not being blindly merged because their combined predicates need table-by-table authorization review.


### Central account and identity
- **Profile bootstrap implemented:** the existing central `auth.html` account flow now safely creates a missing `public.profiles` row after signup, login, and email-confirmation session recovery. It uses the existing profile table and insert-only conflict handling, preserving profile details already saved by the user. Live end-to-end signup/login verification remains pending.


### Student Connect — implementation update, 20 December 2026
- Added a dedicated `student-connect.html` workspace linked from the ecosystem dashboard and community navigation.
- Added an opt-in directory backed by `student_directory`. It is off by default and exposes only the fields the student deliberately submits; email, phone and private `profiles` records are not queried by the directory.
- Added connection requests with recipient-only accept/decline controls, accepted-connection conversations, participant-only private messages, and database-generated notifications for requests, acceptances and messages.
- Added RLS to all five new tables and verified it is enabled. Verified directory rows are visible only when explicitly published; connection and message policies require the relevant participant; notification reads and updates are owner-scoped.
- Tightened column grants so clients cannot change connection sender/recipient fields or edit notification content; users can only update request status and notification read time.
- Render deployment for commit `fc39254ebf0366742205958819df249c323db077` reached `live`.
- Live URL: `https://orynqia.name.ng/student-connect.html`.
- Remaining validation: test two real accounts end-to-end (opt-in, request, accept, message, notification, opt-out) and test abuse-report/moderation handling before treating the workflow as fully production-validated.


### Student Connect safety and notification update — 20 December 2026
- Added `student_reports` with constrained report categories/statuses, reporter ownership, optional reported-user/content references, moderator notes and review timestamps.
- Enabled RLS. Authenticated users can submit reports and read only their own; the existing database-backed admin role is required to read the moderation queue or update review status. Anonymous access is not granted.
- Added profile and message report actions to Student Connect.
- Added a separate admin-only moderation queue at `student-connect-moderation.html`, with open/reviewing/resolved/dismissed filters and moderator notes. The queue does not automatically suspend or delete accounts.
- Expanded the notification panel to show the latest 50 items, filter unread notifications and mark all notifications read.
- Database access verification: RLS enabled, policies present, authenticated select/insert grants present, anonymous select denied.
- Remaining validation: exercise report submission and admin review with two real accounts; verify notification filtering/mark-all-read in a browser; check all report categories and invalid values are rejected by the database.


### Student Connect user blocking — 20 December 2026
- Added `student_user_blocks` with one-way ownership: each account can view, create and remove only its own blocks. Self-blocking and duplicate blocks are prevented.
- Added a private-schema security-definer helper that checks both directions of a block without exposing the block list to the other account. Execution is restricted to authenticated users and the function uses a fixed `pg_catalog` search path.
- Updated directory, connection-request, conversation and message RLS policies so either direction of a block hides the two profiles from one another and prevents new requests, conversation access and message reads/sends.
- Added block actions on directory cards and active conversations, plus a private blocked-accounts list with unblock controls.
- Verified policy definitions and grants: RLS enabled; authenticated users can select/insert/delete only through owner-scoped policies; anonymous table reads are denied. Security advisor still reports the previously known leaked-password protection warning; no new security finding was returned.
- Remaining validation: test block/unblock with two real accounts and confirm existing conversation access is denied for both participants after a block; browser-level checks remain outstanding.


### Student Connect verification and trust indicators — 20 December 2026
- Added the private Storage bucket `student-verification-evidence` with a 5 MB limit and PDF/JPEG/PNG/WebP MIME allowlist. Evidence objects are scoped to the uploader's user-ID folder; object reads are limited to the owner or an administrator. Admin review links are signed for five minutes.
- Added `student_verification_requests` with owner/admin read access, student-only pending submissions, administrator-only review updates and a unique pending-request constraint per account.
- Added `student_verification_badges`, which contains only approved user IDs and verification timestamps. Authenticated users can read approved badges; only administrators can manage them.
- Added a database trigger that publishes a badge when an admin approves a request and removes it when rejected. Students cannot write their own badge or set a request to approved.
- Added student request/status UI and verified badge display in the directory. A profile or confirmed email alone is not presented as identity verification.
- Added an admin verification queue with private evidence access and approve/reject controls.
- Validation still required: test evidence upload and signed-link access as a student and admin, plus approval visibility using separate student accounts. No student has been pre-verified.


### Paystack ledger and shared Premium membership hardening — 20 December 2026
- Extended `public.payments` with Paystack transaction ID, actual paid amount in kobo, gateway fee in kobo, channel, paid timestamp, verification timestamp and failure reason. Added nonnegative/amount consistency checks, a unique Paystack transaction-ID index and user/date history index.
- Added a unique payment-to-subscription index so one payment reference cannot create multiple membership rows.
- Added a server-only atomic activation RPC. It locks the payment row, validates plan price and fee-inclusive amount, records gateway audit details, is idempotent per payment and extends a user's existing dated active Premium period rather than overlapping it.
- Updated both the authenticated return verifier and Paystack webhook to use the same atomic activation routine. The webhook now applies the same requested-amount, paid-amount, gateway-fee and transaction-ID checks as the return verifier.
- Tightened payment/subscription database grants: signed-in users can read their own records through RLS; anonymous and authenticated clients cannot insert, update or delete payment or subscription rows. Service-role backend functions retain operational access.
- Removed the duplicate subscription read policy.
- Added `payment-history.html`, a private account page showing transaction and membership history, and linked it from pricing and the student dashboard.
- Existing checkout remains labelled test mode. No live-mode switch, real-money payment or production price change was made.
- Existing historical subscription rows were preserved. Two dated active monthly rows were already present for one account, reflecting two separate successful payment references; this rollout does not rewrite historical payment or subscription records.
- Validation still required: test a Paystack test transaction end-to-end through both callback and webhook, verify duplicate webhook delivery is idempotent, and confirm payment-history access with two different accounts. No real-money charge was initiated.


## CBT and question-bank expansion — 20 December 2026

### Completed in this implementation pass
- Added secure cloud persistence for CBT attempts, including exam, subjects, practice mode, timing, score, percentage and setup settings.
- Added `practice_attempt_answers` with row-level security and ownership checks, preserving each question, answer choices, selected answer, correct answer and explanation for later review.
- Added the student Practice Results page and linked it from CBT and the student dashboard.
- Added 25 independently written, free JAMB UTME 2027 practice questions across Biology, Chemistry, Mathematics, Physics and Use of English. All are labelled `ORYNQIA Original Practice`, with explanations; they are not official 2027 exam questions.
- Verified the question database now contains 95 published original questions across 34 subjects. The 2027 practice set now includes 5 questions each in Biology, Chemistry, Mathematics, Physics and Use of English, plus the existing Literature-in-English set.
- Updated the question bank to display the content source on each question and clarify that original practice is not official past-paper content.
- Strengthened the administrator CSV importer: validates exam names, year range, required columns, answer-option consistency, rights metadata, source URLs for non-original material, duplicate rows in a file and likely duplicates already in the database. Imports remain unpublished until administrator review.
- Strengthened the question review queue so non-original content requires a source-evidence URL and explicit confirmation before publication.

### Verified limits and remaining work
- JAMB UTME 2010–2025 historical records in the database: 0. Do not advertise the historical archive as available.
- The 95 published questions are original ORYNQIA practice items, not copied official past papers.
- The new CBT results page and question-bank/admin changes reached a Render deployment marked `live`. Student-side end-to-end testing with a fresh completed attempt is still required to confirm cross-device answer-review sync in a real signed-in browser.
- The 80 planned textbook catalogue entries remain draft plans; no textbook chapters or complete volumes have been published.
- Continue content expansion by syllabus topic, with answer-key review and provenance checks. Historical exam content must only be added where the source and commercial usage rights are documented.


### Android PWA and offline practice foundation — 20 December 2026
- Added a web app manifest, root-scoped service worker, offline fallback page and PWA registration to the homepage, authentication, dashboard, CBT, question bank, practice results and textbook pages.
- The service worker caches the app shell and uses network-first navigation with an offline fallback. It also caches the Supabase browser module dependencies from jsDelivr after successful online requests; Supabase API calls and payment requests are not cached.
- CBT now stores only free original/public-domain question packs locally after the student successfully loads them online. Premium and licensed questions are not copied into the offline pack.
- When offline, CBT can start from a previously saved free question pack. Offline scores are saved locally; automatic background upload of offline attempts has not yet been implemented.
- The PWA shell and offline CBT changes reached a Render deployment marked `live`. Actual Android install prompt behaviour and airplane-mode testing still need verification on a physical Android device.


### Textbook authoring and online reader foundation — 20 December 2026
- Audited the existing 80-volume textbook catalogue and confirmed there were no textbook chapters before this pass. The catalogue remains draft-only until actual content is authored and reviewed.
- Authored the first original JAMB UTME Chemistry chapter: “IUPAC Nomenclature: Naming Organic Compounds”. It includes learning objectives, parent-chain roots, numbering rules, substituents, functional-group naming patterns, worked examples and common examination errors.
- Added 3 worked examples and 8 original self-test questions with answer explanations to the chapter record.
- Added `textbook-reader.html` with chapter reading layout and an interactive self-test; added a “Read online” action to published textbook cards. PDF download remains available when a published volume has a stored PDF.
- The Chemistry textbook and chapter remain unpublished drafts. This is deliberate: the current chapter read policy is administrator-only for draft volumes, and the published-chapter policy must be hardened to enforce Premium membership at the database/RLS layer before any premium chapter is published. Do not rely on browser-only membership checks as content protection.
- Next: review the first chapter, complete database-level Premium access control for chapters, then author further syllabus-mapped chapters and generate downloadable PDFs from approved content.

- Follow-up security hardening: replaced the broad published-chapter read policy with an authenticated-user policy that permits free published chapters and requires a currently active, date-valid Premium subscription for premium chapters. Administrator draft preview remains available through the existing admin policy. The policy definition was re-read from PostgreSQL after migration to verify the new rule is active.


## Examination catalogue expansion — 26 December 2026

### Implemented
- Added a searchable, category-filtered examination catalogue backed by `public.exam_catalogue` at `/exams.html`.
- Seeded 45 examination entries across school, admission, international, professional, health, recruitment and public-service categories.
- Expanded the exam selectors in both the CBT and question-bank pages to include the catalogue's additional examination options.
- Added direct exam deep-links from the catalogue to the question bank and CBT via the `?exam=` query parameter.
- Added subject options for recruitment, public-service and professional examination practice.
- Added the catalogue route to the main sitemap and linked it from exam preparation, CBT and question-bank navigation.
- Expanded the `exam_questions.exam` database constraint to accept the additional examination names.
- Restricted student-facing local question-bank and CBT queries to records with `verification_status='approved'`, published status and cleared redistribution rights.
- Added the applied Supabase migration source file at `supabase/migrations/20261226164003_expand_exam_catalogue_and_exam_question_constraints.sql`.

### Database audit at implementation time
- Catalogue: 45 active examination records.
- Question database: 290 total records across the existing eight exam labels.
- Only 15 records were both published, rights-cleared and answer-approved; all 15 are ORYNQIA original JAMB UTME practice questions for 2027.
- The remaining published JAMB records and all existing WAEC, NECO, GCE, NABTEB, Post-UTME, SAT and TOEFL records are not yet answer-approved for student delivery.
- The 45-entry catalogue is not evidence that 45 complete question banks exist. Exams without approved question sets must show an empty/coming-content state rather than fabricated questions.

### Remaining before claiming full examination coverage
- Acquire or create lawful, exam-specific question sets for every examination, with source/permission metadata and answer review.
- Import current-year questions only after verifying the official exam cycle, syllabus, answers and redistribution rights.
- Add exam-specific CBT rules: subject combinations, duration, section structure, question types and marking rules. Recruitment and international exams must not all inherit JAMB defaults.
- Add/verify theory, essay, listening, speaking and practical assessment flows where required; MCQ-only CBT is not sufficient for every exam.
- Test the catalogue and deep links on the deployed custom domains and complete student/admin end-to-end tests.
- Configure a licensed question API provider (SdashAPI credentials are not currently confirmed) or continue with curated, original question authoring. Do not scrape or republish another platform's question bank without permission.

### Deployment
- Render static site `orynqia` is configured for automatic deployment from GitHub `main`.
- Render reported the latest deployment for commit `8ef4f0f5f95f74c7df3c83ea3e24335b38ddef58` as `live` at implementation time. Custom-domain page rendering still requires a browser check.

### Student-ready catalogue count correction — 26 December 2026
- Corrected the examination catalogue's availability metric so it counts only questions that are published, have an allowed rights status and have passed answer approval.
- The catalogue no longer counts merely published-but-unverified records as ready for student practice.
- Current database audit: 290 total records, 110 marked published, 15 currently meet all three student-delivery checks. Counts can change as the review queue is processed.

### Reliability and question-quality hardening — 26 December 2026
- Added a database trigger that rejects incomplete questions, missing explanations, fewer than two usable options, and a correct-answer key pointing to an empty option.
- Answer verification now requires a reviewer identity, timestamp and meaningful review notes.
- Publishing requires an approved answer, accepted rights status and recorded source evidence; non-original content must include an HTTP(S) evidence URL.
- Added a normalized duplicate-question unique index per exam, year and subject to prevent duplicate imports even when concurrent uploads occur.
- Added partial indexes for student delivery and admin review queue performance.
- Updated the admin CSV importer to validate examination names against the active examination catalogue rather than a short hard-coded list. It also checks question/explanation length and duplicate options.
- The question review interface now requires reviewer notes before marking an answer checked. Review pagination/filter improvements are included in the latest admin update.
- Current student-visible question count remains zero until content is genuinely reviewed and approved; existing records remain unpublished.

## Question review audit trail — 26 December 2026

- Added `exam_question_review_audit` as an append-only event history for question insertions, content edits, verification changes, rights changes, publication changes and deletions.
- Audit events capture the authenticated actor when available, question/exam context, old and new review/publication state, changed field names and timestamp.
- Row-level security is enabled. Authenticated reads are restricted to `private.is_admin()`; anonymous access and direct client writes are revoked.
- A database trigger records lifecycle events independently of the admin interface, so updates made through other trusted workflows are also auditable.
- Admin console includes a latest-50 event view with manual refresh. No answer text or full source material is duplicated into the audit table.

## Safer question imports and live quality reporting — 26 December 2026

- Replaced immediate CSV insertion with a two-step validate/preview/confirm workflow. The administrator sees exam/year/subject/rights counts and a small question sample before explicitly confirming.
- Added stricter row validation for the selected correct option, normalised duplicate options, source URL format, question/explanation length, active exam catalogue membership and accepted rights labels.
- Duplicate checking now paginates through all matching existing rows instead of relying on a single 1,000-row response. The database unique index remains the final concurrency-safe duplicate guard.
- CSV preview locks the selected file until the preview is cancelled or committed, preventing accidental confirmation of a different file.
- Added recent import-batch history so administrators can inspect imported/expected counts, source, rights label, status and review notes after successful or partial imports.
- Expanded the question coverage dashboard with counts for approval backlog, missing explanations, missing source names, rights-evidence gaps, invalid answer keys and unpublished review backlog.
- Imports remain unpublished by default. A successful CSV validation or a rights label is not a substitute for human answer verification or proof of reuse permission.


## Student learning insights — 29 December 2026
- Expanded `practice-history.html` with evidence-based learning insights derived from the signed-in student's own `practice_attempt_answers` records.
- Added overall answer accuracy, number of recorded subjects, correct-answer count, subject-level accuracy bars, and a seven-day completed-practice consistency view.
- Weak-subject guidance is shown only when answer records support it; fewer than three answers are explicitly treated as an early signal, not a reliable weakness.
- The page clearly distinguishes score-only legacy attempts from attempts with detailed answer records. It does not invent topic-level insights because the current answer-history schema stores subject but not topic.
- Confirmed RLS policies restrict attempt and answer reads to the authenticated owner. No student data is made public and no schema change was required.
- Validation: the updated module script passed JavaScript syntax parsing. Live browser and student-account end-to-end validation remain pending.

## Adaptive subject revision recommendations — 29 December 2026
- Added a revision-focus panel to the student study plan using the signed-in student's own `practice_attempt_answers` records.
- Aggregates subject accuracy from saved answers and ranks lower-accuracy subjects first; no topic-level recommendations are fabricated because answer records do not contain a verified topic field.
- Marks subjects with fewer than three answers as an early signal rather than a reliable weakness.
- Students can add a suggested one-hour revision session directly to their existing timetable. Existing timetable entries and completion controls remain intact.
- The first revision-planning release used browser-local storage. The follow-up now uses the existing `student_study_plan_items` table for account-scoped cloud persistence; no duplicate schedule table was created.
- Signed-in students synchronise sessions across devices, with automatic retry when the device reconnects or the page becomes visible, plus a manual Sync now action.
- Existing records use the table's owner-scoped RLS policies. The table has SELECT, INSERT and UPDATE policies tied to `auth.uid()`; deletion is represented by `deleted_at` soft-delete tombstones because no DELETE policy is present.
- Browser-only legacy sessions are kept separate from account storage and require an explicit import action, preventing one device user's plan from silently moving into another account.
- Sync merges records by `updated_at`, preserves deletion tombstones, paginates reads and batches writes. Backup restore validates identifiers, field lengths, dates and allowed priority values before adding sessions.
- Existing timetable, progress counts, print, JSON backup/restore and adaptive subject recommendations remain available. Offline changes remain on the device and retry after connectivity returns.
- Validation: RLS enabled; owner-only SELECT/INSERT/UPDATE policies and `(user_id, task_id)` primary key confirmed; no rows existed in the cloud plan table at implementation time; inline scripts passed JavaScript syntax parsing. Live browser tests with multiple signed-in accounts/devices remain pending.

### Student revision planning — 29 December 2026
- Added a personal examination target to the existing Study Plan. A signed-in student can save an examination label and their own chosen date; the page displays a live day countdown and makes clear that the date is student-entered, not an official examination timetable.
- Added `public.student_exam_targets` with one target per student, foreign-key ownership, RLS enabled, and four owner-only SELECT/INSERT/UPDATE/DELETE policies. No service-role key or privileged browser access is used.
- Added a rolling seven-day study calendar generated from the student's actual saved study sessions, with daily session summaries and planned-versus-completed study-hour totals.
- Exam targets are loaded and saved through the signed-in Supabase account, so they are available across devices. Students who are not signed in can still view their local timetable, but exam-target saving is disabled.
- Verified the new table exists with RLS enabled and exactly four policies. Render deployment was triggered for the Study Plan update; confirm the final deployment status before treating it as live.
- Remaining validation: test saving, reloading, clearing and cross-device visibility using a real signed-in student account; browser-level visual and mobile testing is still required.

### Personal daily and weekly study targets — 29 December 2026
- Added account-synchronised daily study-time and weekly completed-session targets to the Study Plan. Students can select a daily target from 30 minutes to 4 hours and a weekly target from 3 to 14 completed sessions.
- Added live progress indicators calculated from actual timetable sessions marked completed. Daily minutes use the duration of completed sessions dated today; weekly session totals use completed sessions dated in the current Monday–Sunday week. Planned sessions are not counted as completed.
- Saved targets use the signed-in user's `student_study_goals` row and are loaded from Supabase on sign-in. The browser client uses the publishable key and authenticated RLS policies only.
- Created `public.student_study_goals` with bounded target values, a user-owned primary key, RLS enabled, and four owner-only SELECT/INSERT/UPDATE/DELETE policies. Added the matching source migration at `supabase/migrations/20261229094500_create_student_study_goals.sql`.
- Verified the database table, RLS state, and policies. Live browser testing with a real student account, cross-device target sync, and mobile visual testing remain pending.


### Revision streaks and achievement milestones — 29 December 2026
- Added a Study Plan revision-streak panel that combines two explicit evidence sources: timetable sessions marked completed and CBT attempts with a non-null `completed_at` timestamp.
- A calendar day counts once when either source has qualifying activity. Planned or unfinished timetable sessions and incomplete CBT attempts do not count.
- Added current streak, longest streak and total active-day metrics, using the student's device-local calendar day for CBT timestamps and date-only timetable dates for study sessions.
- Added a seven-day activity view showing completed study sessions and completed CBT attempts separately.
- Added derived milestones for first activity day, 3/7/14/30-day streaks, five completed study sessions and five completed CBT attempts. Milestones are calculated from actual records and are not stored as claims or paid rewards.
- No database schema change was required. CBT attempt reads are scoped to the signed-in user's own rows and continue to rely on the existing RLS policies; timetable activity comes from the account-synchronised study plan.
- Current database audit at implementation: 5 practice-attempt rows, 0 with a completed timestamp, and 0 study-plan rows. The panel therefore starts with an honest empty state until students record qualifying activity.
- Validation still required: GitHub Actions on this commit, Render deployment confirmation, and real signed-in browser testing of CBT completion, study completion, timezone boundaries, and mobile layout.


### Account-synced study reminder preferences — 29 December 2026
- Added `student_study_reminder_settings` with one account-owned row per student: enabled/paused state, local reminder time, selected weekdays, timezone and update timestamp.
- Enabled RLS and four authenticated owner-only policies (SELECT, INSERT, UPDATE with ownership checks, DELETE); explicitly revoked table privileges from `anon` and `public`, and granted table access to `authenticated` only.
- Added the reminder settings panel to `study-plan.html`: choose a time, pause/enable the schedule, select weekdays, save to the signed-in account, and optionally request browser notification permission.
- Reminder delivery is deliberately scoped to the Study Plan being open. It checks every 30 seconds, uses the device's local clock and weekday, and avoids repeating a reminder more than once per account per local date on the same browser.
- When browser notifications are unsupported or denied, an in-page reminder notice remains available. Permission is requested only after the student presses the explicit enable button.
- This is not background push delivery. Service-worker push subscriptions, VAPID keys, a secure delivery worker and server-side scheduling are not yet configured; no background notification capability is claimed.
- Verified in Supabase: RLS enabled, four owner-only policies present, authenticated table privileges available, and anonymous table privileges revoked. GitHub Actions validation passed for the Study Plan update, and Render deployment `dep-dcpp5jmu5ums738jdimg` reported `live`. Real-account/device testing remains outstanding; the subsequent repository-head deployment was still building at the last check.


## Phase 1 — ecosystem audit and Combo design implementation — 29 December 2026

### Repository baseline
- Confirmed the repository default branch is main and reviewed the current Combo dashboard, pricing page, central authentication flow, shared brand stylesheet and latest GitHub Actions runs.
- The latest baseline validation and Pages build for commit 92113905b10ba3c5418d555131f3530046016790 both completed successfully.
- The Combo dashboard and pricing page were reviewed before changes. Existing Supabase membership reads, Paystack checkout invocation, plan identifiers, displayed prices, allowance copy, and sign-in entry points were retained during this visual pass.

### Delivered in this phase
- Replaced the Combo dashboard's generic card styling with a distinct premium membership presentation: dark navy editorial hero, warm neutral canvas, restrained teal accents, clear service panels, explicit access states and responsive layouts.
- Rebuilt the Combo pricing presentation with a considered four-plan comparison, clearer hierarchy, readable allowance lists, restrained featured-plan treatment and responsive plan cards.
- Added DESIGN-SYSTEM.md to define ecosystem-wide standards for professional commercial layouts, product-specific identities, accessibility, responsive behaviour, truthful content and safe preservation of backend logic.

### Commits
- Combo dashboard: b776345ecba1009e2b244c503905cead4c6ebe7d
- Combo pricing: 03f04f4ca8c8e8558c724622c6ddc571834abbe5
- Ecosystem design standards: recorded in the commit immediately preceding this roadmap update.

### Verification status
- GitHub Pages build and deployment runs were queued for the two Combo commits at the time of this record; do not claim those visual changes are live until the runs complete successfully.
- The latest baseline code-validation workflow passed before the Combo visual commits. A fresh validation run for the new commits is still required.
- A live browser session and authenticated Combo account were not available for end-to-end testing in this pass. Paystack test checkout, webhook confirmation, admin approval, membership activation/expiry, separate allowances and logout/login must still be tested.
- Central authentication currently transfers the Supabase access and refresh tokens in the destination URL fragment for cross-subdomain handoff. The central portal explicitly rejects the legacy wallet origin, but the handoff mechanism itself requires a reviewed server-mediated, single-use exchange before it can be considered token-free. Do not make an untested client-only change that strands existing sessions.
- The current Combo pages call the existing initialize-payment Supabase function and rely on the configured project publishable key. No secret key was added to client code and no live charge was attempted.

### Remaining Phase 1 work
1. Inspect every auth entry point, callback, allowed return origin and service redirect. Remove legacy wallet destinations at their source and design a secure one-time cross-subdomain session exchange.
2. Trace Combo payment initialization, Paystack callback, webhook verification, admin approval, entitlement activation, expiry and renewal against the live schema and function configuration.
3. Run real authenticated tests with the user's approval and test-mode payment credentials; do not use live money.
4. Inventory all ecosystem subdomains, pages, assets and links; identify missing headers/logos, broken routes, stale URLs and inconsistent design.
5. Confirm all deployments and run desktop/mobile, accessibility, security and workflow smoke tests before closing Phase 1.


---

## Production-readiness programme — 29 December 2026

This section is the active cross-ecosystem delivery checklist. A source-code commit or successful static deployment alone does not count as end-to-end completion.

### Phase 1 — production routing, identity and deployment integrity
- [x] Confirm the live Combo DNS target and identify the real hosting platform.
- [x] Identify the cause of the Combo API-key mismatch: the public Combo hostname was serving an older Cloudflare Pages deployment while newer code had been deployed to a separate Render static site.
- [x] Deploy the current Combo dashboard and pricing files to the actual Cloudflare Pages production project orynqia-combo.
- [x] Ensure the active legacy public Supabase key is used by the deployed Combo browser client.
- [x] Remove the access/refresh-token fragment from the Combo browser address bar before attempting session exchange, including when that exchange fails.
- [ ] Replace URL-fragment token handoff from the central account with a short-lived, single-use server-mediated exchange.
- [ ] Repair Cloudflare Pages GitHub source integration. The Pages source-connect API returned Cloudflare error 8000011 (internal Git installation issue); Combo therefore required a direct production asset deployment. Until Git integration is repaired, Git commits alone do not update the live Combo Pages project.
- [ ] Audit all 54 DNS records against actual Cloudflare Pages/Render services and the intended product/subdomain map.
- [ ] Investigate the students.orynqia.name.ng DNS target orynqia-students.pages.dev: it was not present in the four Pages projects returned by the connected Cloudflare account at this audit.
- [ ] Verify all sign-up, email-confirmation, sign-in, logout, password-reset, session-refresh, membership-expiry and cross-subdomain routes with real accounts.
- [ ] Remove retired wallet redirects and ensure all authentication returns use the central one.orynqia.name.ng identity service.

### Phase 2 — shared identity, access and payments
- [ ] Implement secure central session handoff without access or refresh tokens in URLs.
- [ ] Verify Student, CLOVEN AI and Combo entitlements are independently checked and synchronised for the same account.
- [ ] Verify Combo plan purchase, Paystack initialization, callback, webhook signature, idempotency, admin approval, renewal, expiry and access revocation in test mode.
- [ ] Confirm the four existing Combo prices remain unchanged unless the owner explicitly requests a change.
- [ ] Test payment history, receipts, refunds, settlement and subscription lifecycle.
- [ ] Review Supabase RLS, grants, SECURITY DEFINER functions, API-key usage and leaked-password protection; do not disable or loosen security controls to silence warnings.

### Phase 3 — ORYNQIA Education / Students
- [ ] Verify every student page, header, logo, navigation link and responsive layout.
- [ ] Finish question-bank catalogue, import validation, source/rights records, publishing review and exam/subject/year filtering.
- [ ] Build out verified JAMB, WAEC, NECO, GCE, Post-UTME, SAT and TOEFL question coverage. Do not advertise the 2010–2025 archive as available until real verified questions are imported and published.
- [ ] Complete CBT attempts, cloud sync, explanations, saved results, analytics and adaptive study plans.
- [ ] Produce and review actual textbook chapters and downloadable PDFs; the catalogue of planned volumes is not equivalent to completed books.
- [ ] Finish PWA install/offline packs, safe background sync and physical Android-device testing.
- [ ] Verify student, tutor and administrator workflows with separate test accounts.

### Phase 4 — CLOVEN AI
- [ ] Verify production Edge Function deployment and central sign-in.
- [ ] Test model/provider configuration, chat, history, quotas, plan enforcement and renewal.
- [ ] Complete academic tools, saved projects/responses, file/vision workflows and mobile layout.
- [ ] Verify CLOVEN AI entitlements are reflected correctly inside Combo.

### Phase 5 — community, learning and business services
- [ ] Complete Student Connect, groups, Q&A, private messaging, notifications, blocking, reporting and moderation.
- [ ] Complete courses, tutor studio, enrolment, virtual classroom and live-session workflows.
- [ ] Complete AJOORA, shop/marketplace, vendor, courier, entrepreneurship and referral workflows, including verified payments, refunds and settlement.
- [ ] Audit Blog/News, Scholarships/Admissions, Search, Learn, Social, HOST, Creative Agency and all other published ecosystem subdomains.
- [ ] Verify each product has its own appropriate professional layout while sharing consistent ORYNQIA brand standards.

### Phase 6 — design system and accessibility
- [ ] Use product-specific layouts and professionally blended colour palettes; avoid generic AI-generated-looking templates.
- [ ] Verify contrast, typography, spacing, page hierarchy, keyboard focus, mobile navigation and responsive tables/cards on every page.
- [ ] Fix the Student dashboard Light Candy theme at the actual deployed Students hosting target; source-only changes are not sufficient.
- [ ] Verify shared headers, logos, footers and navigation links across all standalone pages.

### Phase 7 — production assurance
- [ ] Run link checks, route checks, JavaScript checks, accessibility checks and mobile viewport tests.
- [ ] Test each major workflow with fresh student, premium, tutor, vendor, courier and administrator accounts.
- [ ] Verify production domains, HTTPS, caching, backups, monitoring, error handling and rollback procedures.
- [ ] Re-run Supabase security/performance/health checks and resolve findings through policy-specific review.
- [ ] Publish a final verified release report. Do not label the ecosystem production-ready until all critical tests pass.

### Combo deployment record — 29 December 2026
- Live DNS: combo.orynqia.name.ng → orynqia-combo.pages.dev.
- Actual production project: Cloudflare Pages orynqia-combo (e60c2fa9-094a-4666-85e9-7ef56ed79437).
- Production deployment created: 807eae26-c0b4-4676-9f68-22ca73efff6d; Cloudflare reported deployment stage success and assigned the combo.orynqia.name.ng alias.
- Deployed assets: /index.html, /pricing.html, /assets/orynqia-brand-system.css, /sitemap.xml.
- The separate Render static service orynqia-combo is not the DNS target for the public Combo hostname. Do not treat a Render deployment as a Combo production deployment unless DNS/hosting is deliberately changed.
- Browser-level Supabase access and real membership reads still require a fresh authenticated browser verification after this deployment.


## 29 December 2026 — production security and Circles design checkpoint

### Completed and independently re-read from provider configuration
- Cloudflare zone minimum TLS version changed from TLS 1.0 to TLS 1.2.
- HSTS enabled for the apex hostname with a six-month max-age; includeSubDomains remains off intentionally until every hostname, including mail/auth infrastructure, is independently validated.
- Added a zone-wide response-header transform for ORYNQIA web hostnames: X-Frame-Options SAMEORIGIN, X-Content-Type-Options nosniff, and Referrer-Policy strict-origin-when-cross-origin. No blanket CSP was added because the existing applications rely on inline scripts and multiple trusted providers; a restrictive CSP requires per-application inventory and testing.
- Cloudflare's managed free WAF ruleset and managed L7 DDoS ruleset are present in the zone ruleset inventory.
- ORYNQIA Circles was redesigned to use the main ORYNQIA commercial design language: Arial/system typography, navy/blue/teal palette, conventional white navigation, compact hero, restrained cards, standard button treatment and matching responsive breakpoints. The previous oversized radial hero artwork, rounded gradient card aesthetic and separate Manrope/DM Sans visual identity were removed. Search and category filters were retained.
- Circles production is served by the Render static site for the main ORYNQIA repository; its deployment for commit af90e6c3b3d25fdbdfe42e2c3069dc117a1086b5 completed with status live.

### Security findings requiring remediation
- Cloudflare account-level two-factor enforcement is currently disabled. Do not enforce it until the owner has enrolled an authenticator and stored recovery codes; account lockout is a real operational risk.
- Supabase leaked-password protection is disabled. Enable from Supabase Auth password security settings after confirming plan support.
- Supabase security advisor reports 26 public SECURITY DEFINER RPCs callable by authenticated users. The reviewed sample includes admin checks and per-user ownership checks, but every function must be individually reviewed; do not blanket-revoke or convert functions because payment, CBT, marketplace and membership workflows depend on some RPCs.
- Supabase reports 12 RLS-enabled tables with no policies. These deny direct table access by default, but each table must be checked against its intended server-only and client-facing use before policies are added.
- One CLOVEN usage reservation RPC still uses deprecated auth.role() for service-role discrimination; replace after regression testing with a supported claim check.
- Student hostname routing needs reconciliation: DNS for students.orynqia.name.ng points at orynqia-students.pages.dev, but that Pages project is not present in the connected Cloudflare account's Pages project list. This explains why repository commits to the Render root service do not necessarily update the student hostname. Do not change this DNS record until the intended production host and its complete asset set are migrated and verified.
- The Cloudflare account does not currently enforce 2FA. Account settings must be secured separately from website headers.
- HSTS includeSubDomains is deliberately not enabled yet; mail and authentication subdomains require explicit HTTPS verification first.

### Outstanding ecosystem phases
1. Repair and document the real production host for every subdomain, especially Students; verify automatic deployments and all aliases.
2. Replace URL-fragment cross-subdomain auth token transfer with a short-lived, single-use server-mediated session exchange; revoke exposed sessions where appropriate and stop tokens appearing in browser URLs.
3. Complete Supabase security review: all SECURITY DEFINER bodies and grants, RLS policies, storage buckets, views, triggers, Edge Functions, secrets and Auth password/MFA settings.
4. Finish Combo's real-account membership checks and Paystack callback/webhook/approval/expiry tests.
5. Complete the Student dashboard visual redesign on its actual production host, including the still-low-contrast announcement/promo/header elements seen in the 29 December screenshots.
6. Complete Education, CLOVEN AI, marketplace, Ajoora, community and remaining service functionality with real-account regression tests.
7. Run a full subdomain/page/link, desktop/mobile, accessibility, performance, backup and incident-response review before declaring production readiness.

Production security cannot guarantee that a website is impossible to hack. The target is layered controls, least privilege, safe defaults, monitoring, tested recovery and ongoing remediation.

- Cloudflare HTTPS redirect is now enabled zone-wide; TLS 1.3 is also confirmed enabled.


## Development continuation — 29 December 2026 (Combo workspace and Circles visual pass)

### Source changes committed
- Rebuilt `combo-site/index.html` as a full learning workspace rather than a bare two-card landing page. Added ORYNQIA logo/navigation, student study photography, separate AI-themed imagery, inline SVG service icons, separate entitlement/allowance panels, clear service actions, membership benefits and responsive layouts. Existing Supabase session, allowance RPC and CLOVEN entitlement query logic were preserved.
- Corrected the Student Dashboard destination in the Combo UI to `https://students.orynqia.name.ng/dashboard.html`; CBT and CLOVEN AI destinations remain separate.
- Refined `circles.html` to follow the main ORYNQIA brand: standard navy/blue/teal palette, white commercial navigation, consistent button contrast, responsive two-column editorial hero with photography and conventional directory cards. Existing search and category filtering JavaScript was preserved.
- Combo source commit: `3ec47a97b3b5206cdd5bbce1a2a063c630948ce1`.
- Circles source commit: `d607427c91cdd317815f550c74c4f245d21ffbe2`.

### Not yet verified
- These are GitHub source commits. Production deployments, live image loading, responsive visual appearance and real-account Combo membership reads have not yet been confirmed in a browser.
- Combo API-key/authentication errors must be diagnosed from the actual production request and Supabase logs; this visual update does not claim to repair authentication or payment behaviour.
- Stock photography is loaded from Unsplash image URLs; verify third-party image delivery and consider moving approved images into the project's own assets for long-term reliability.
- No security setting was loosened. The security programme remains open: complete per-function SECURITY DEFINER review, RLS/grants/storage review, secret scanning, central token handoff replacement, leaked-password protection, MFA, host/DNS inventory, and end-to-end payment/auth tests.


### Production deployment confirmation — 29 December 2026, 12:56 local
- Circles: the root Render static service `orynqia` (service `srv-dcj77e8n74is73ask6mg`) auto-deployed commit `e15ccb004757b7f6fc014e51c135d2403d72d1d1`; Render reports deployment `dep-dcppv2mq1p3s73eta250` status `live`. Cloudflare DNS for `circles.orynqia.name.ng` is a proxied CNAME to `orynqia.onrender.com`, matching that service. This confirms the new Circles source is on its production host; a visual browser check is still outstanding.
- Combo: Render auto-deployed the new source to its separate Render service, but Cloudflare DNS for `combo.orynqia.name.ng` points to the Cloudflare Pages project `orynqia-combo`, not Render. To update the actual public host, directly uploaded the four complete deployed assets (index, pricing, sitemap and shared brand stylesheet) to Cloudflare Pages and created production deployment `f7c9e5cd-9f91-4603-9212-370a2a7bea22`. Cloudflare reports latest deploy stage `success`; preview URL `https://f7c9e5cd.orynqia-combo.pages.dev`; custom domain remains `combo.orynqia.name.ng`.
- This is an ad-hoc direct upload. Automatic GitHub-to-Cloudflare Pages integration remains unresolved; future GitHub commits will not automatically update Combo production until the source integration is repaired or a repeatable deployment pipeline is added.
- No real authenticated browser test or Paystack transaction was performed. Do not infer that API-key, membership lookup, login handoff or payment issues are solved merely because the static deployment succeeded.

### Current security review snapshot — 29 December 2026
- Re-ran Supabase Security Issues for project `mekiuquhbnorwigijsqa`. Findings: leaked-password protection disabled (1 warning); 26 public SECURITY DEFINER functions executable by authenticated role. The reviewed samples include explicit `auth.uid()` and/or `private.is_admin()` guards, and payment activation functions are not executable by anon/authenticated. However, every flagged function still needs a signature/body/authorization audit. Do not blanket-revoke execution: user-facing membership, question allowance, community, game and delivery RPCs are intentionally called by signed-in clients.
- Cloudflare DNS reads confirm Circles and Combo host targets as recorded above. The global TLS/WAF/response-header baseline is documented in the preceding security checkpoint; remaining account MFA and Supabase Auth password protection require owner enrollment/configuration or supported dashboard actions.


### Combo production cache/security headers — 29 December 2026
- Added `combo-site/_headers` with X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, Referrer-Policy: strict-origin-when-cross-origin, and a restrictive Permissions-Policy disabling camera, microphone and geolocation for this static workspace.
- Added no-store/no-cache headers for the dashboard and pricing HTML so clients do not continue serving a stale page after deployment; static brand CSS is cacheable as an immutable versioned asset.
- Deployed the full Combo production asset set to Cloudflare Pages again, including `/_headers`. Deployment `d4ecaf17-d85b-49d5-b161-975bf8a7377e` reports production deploy stage success. Preview URL: `https://d4ecaf17.orynqia-combo.pages.dev`; custom domain remains `combo.orynqia.name.ng`.
- Supabase log review shows the old publishable-key 401s were generated before the 11:56 UTC production deployment. No post-deployment authenticated request has yet been observed, so the API-key fix remains pending browser verification.


### Post-deployment Combo API verification — 29 December 2026
- After Cloudflare production deployment `d4ecaf17-d85b-49d5-b161-975bf8a7377e`, Supabase edge logs recorded the Combo browser's `get_my_question_allowance` RPC as HTTP 200 and its `product_entitlements` lookup as HTTP 200 at 11:56:46 UTC. Their preflight OPTIONS requests also returned HTTP 200.
- The prior `UNAUTHORIZED_INVALID_API_KEY` / `bad_length` events were from requests before this production deployment. The two main membership data requests are now successfully reaching Supabase from the public Combo origin. This verifies the API-key/data-request failure path is corrected for that browser request.
- Still not verified: the rendered card values in the user's own browser, the central auth redirect/session lifecycle, the actual membership status/allowances for all product combinations, and Paystack checkout/webhook/admin approval/expiry. No payment was initiated.


## Atlas search repair and Combo dashboard redesign — 29 December 2026, 12:03 UTC

### Atlas diagnosis
- Reviewed the actual live Atlas frontend source (`atlas.html`) and Atlas AI dashboard (`atlas-dashboard.html`). Both were still sending the project's obsolete/invalid `sb_publishable_...` key to Supabase. Replaced it with the active legacy public anon key for project `mekiuquhbnorwigijsqa`; the dashboard's Supabase Auth client now uses the same valid public project key.
- Supabase function logs for the user's failed JAMB search showed the Edge Function was reached, then returned HTTP 502 because every configured live provider path failed: Serper and SerpAPI were unavailable (no usable provider success), and the DuckDuckGo HTML parser returned no parseable results. This is the actual cause of the displayed search failure after the API key issue is separated out.
- Deployed `atlas-search` Edge Function version 15 with a Bing RSS fallback and a more tolerant DuckDuckGo result parser. Then deployed version 16 adding a Google Search relay fallback and a graceful 200 response containing relevant ORYNQIA first-party resources if all external providers are unavailable. Public search endpoint remains `verify_jwt=false` as it is a public search function; input length, IP rate limiting, and response caching controls remain in function logic.
- Updated `atlas.html` and `atlas-dashboard.html` to use the valid public anon key. Improved the main search page's error-state wording so local ORYNQIA results remain discoverable when live external search providers are unavailable.
- Root Render service `orynqia` deployment for commit `79408efaddd4be063cd056225b8f569fd8783f05` reports `live`; this includes both Atlas frontend fixes. Function version 16 is active.
- Automated direct POST testing from the Cloudflare execution environment did not reach Supabase (403 before a function log was recorded), so the post-version-16 browser search flow still needs a real user-browser test. The user's earlier failing request did reach version 14 and returned 502 with provider-parser errors.

### Combo dashboard redesign (user requested a real dashboard, not a marketing hero)
- Replaced the oversized landing-page hero with a conventional signed-in application layout: white left navigation rail, compact topbar, clear welcome header, membership status banner, three concise access summary tiles, two service workspace panels with photography and SVG icons, separate allowance text, quick-access links, and a membership information panel.
- Preserved the actual Supabase session handoff, logout, Student allowance RPC and CLOVEN entitlement query. Added data-bound access summary labels; no fake usage metrics or fabricated activity history.
- Fixed the visual structure that had made the previous page look like a generic promotional template. Removed the misleading blank white CTA and gave the user a practical workspace-first layout with standard navigation, clear typography and responsive mobile behaviour.
- Combo source commit `4493e65226fef6d788508a2f6b6d9188f0f97d30` is deployed to the actual Cloudflare Pages production project `orynqia-combo`, deployment `4dfbfde8-d4c7-48c3-a56a-c15dfa183bb6`, stage `success`. The public custom domain `combo.orynqia.name.ng` points to this Pages project.
- Still outstanding: visual inspection in the user's own browser at desktop/mobile sizes; test real Student-only, CLOVEN-only, Combo-active, expired and signed-out accounts; verify allowance values and central login/logout; and run a test-mode Paystack transaction through webhook and admin approval. No payment was initiated.


## CBT availability diagnosis and Scholarships redesign — 29 December 2026, 12:09 UTC

### CBT
- Audited production `public.exam_questions`: 290 records exist; 0 are published; 0 have `verification_status='approved'`; 290 have a cleared rights_status value; 0 meet the combined CBT delivery gate. The secure `start_cbt_exam` function explicitly requires `is_published=true`, `verification_status='approved'`, rights_status in licensed/permission_granted/original/public_domain, matching exam/subject/year and an accessible tier. Therefore the user's reported “No published, approved and accessible questions match this selection” is accurate and is caused by the entire current question bank still being unpublished/unapproved, not by the selected subject UI.
- Confirmed the active Supabase project's legacy anon key is enabled. Replaced the stale `sb_publishable_...` value in `cbt.html` with the currently active legacy anon key for project `mekiuquhbnorwigijsqa` (the Supabase key listing shows both the legacy anon key and publishable key as enabled).
- Updated CBT error handling to distinguish unavailable approved question sets from general authentication/network failures and explain that the question bank has not completed review/publication. It recommends another selection or the Question Bank and explicitly states unreviewed questions are not served. Did not bulk-approve or publish unreviewed questions, and did not weaken the server-side gate.
- CBT frontend commit `2aad9f92c9cf79966c25f8ead4f42d9aeafda7dd` was deployed by Render as `dep-dcpq51h42hec73f4u550`, status `live` before the subsequent deployment superseded it.
- Required next action: complete academic/answer-key/rights review and approve a real question batch through the admin workflow. Until at least one suitable batch is approved, CBT cannot start a real question session. Do not misrepresent draft records as available past questions.

### Scholarships subdomain
- Replaced `scholarships.html` with a professional light-background directory aligned with the ORYNQIA brand: white navigation header, navy/teal/white palette, carefully spaced typography, responsive layout, original inline vector illustration of a student preparing an application, search and category filters, six official funding provider links, application preparation steps, private browser-based application tracker and document checklist.
- Official providers included: Federal Ministry of Education scholarship portal, Federal Scholarship Board information, NELFUND (clearly labelled a loan, not a scholarship), Chevening, Commonwealth Scholarships and DAAD. The page does not claim any application window is open and directs users to verify deadlines and eligibility with sponsors.
- Preserved localStorage tracker and checklist keys so existing browser data remains compatible. Improved safe URL validation, escaped tracker output, bounded saved entries and responsive controls.
- Commit `59b04aa429aba3bf651bbc536a91c2bba559ed72` deployed to Render service `orynqia` as `dep-dcpq5f29lscs73eo2p4g`, status `live` at 12:08:35 UTC.


## Exam preparation guide visual and plain-language redesign — 29 December 2026, 12:11 UTC

- Rebuilt the hero into a two-column editorial layout with an original inline anime-inspired student illustration (accessible SVG title/description), clear plain-language headline and three purposeful actions.
- Added an illustrated four-step explainer (Learn → Practise → Check → Improve), with contextual stock photography and plain-English examples for learners who are new to exam preparation.
- Added a realistic 90-minute sample revision routine with stock photo, simple timings and an explicit note that it is adjustable; added simple descriptions of JAMB UTME, WAEC/NECO, Post-UTME and SAT/TOEFL.
- Preserved the original exam guides, official links, SEO metadata, question coverage caveats, CBT/question bank/CLOVEN links, FAQ and existing study guidance. Improved mobile layouts for the new sections and image alt text/lazy loading.
- Commit: `31ff3662c9cbfd07d30ce9d01c3e0d54d4a6f979`.
- Render root production service `orynqia` deployment `dep-dcpq6kvb9u1s738rb020` reports `live` at 12:11:08 UTC.
- Stock photos are remotely served by Unsplash and need real browser/image-load and mobile visual checks; the anime illustration is embedded inline and does not depend on a third-party image host.
- Browser-based visual, keyboard/accessibility and link smoke tests remain outstanding; deployment success alone is not a full QA pass.

### Remaining ecosystem work — reconciled from current repository roadmap and Cloudflare DNS inventory, 29 December 2026

#### P0 — production routing and core user journeys
- Reconcile every public hostname with its actual hosting target and deployment pipeline. DNS inventory currently contains 54 records, including 44 CNAMEs and 43 proxied records. Most services point to the shared Render root service, while Blog, CLOVEN AI, Combo and HOST use separate Cloudflare Pages projects; Students points to `orynqia-students.pages.dev`, a Pages project not visible in the connected account's current Pages project list. Confirm that every service host serves the intended distinct page, assets and routes rather than the same root fallback.
- Fix Students production hosting ownership/automatic deployment first; repository changes do not necessarily update the Pages host.
- Implement and test secure single-use server-mediated cross-subdomain authentication. Remove URL-fragment token handoff and ensure tokens never appear in browser history, query strings, referrers or logs. Verify signup, login, logout, email confirmation, password reset, return paths and session expiry across all services.
- Complete Combo real-user entitlement combinations, allowance rendering, sign-in/out and membership lifecycle. Run Paystack test checkout, callback, webhook signature/idempotency, admin approval, renewal, expiry, refund and access-revocation tests. Repair automatic GitHub-to-Cloudflare Pages deployment for Combo.
- Complete the central account experience at `one.orynqia.name.ng`, account/dashboard pages and every service's account/return links.

#### P0 — question bank and CBT
- Review all 290 current question records for source provenance, academic correctness, answer key, explanation, duplicate status and rights. The latest production audit found zero published and zero approved records, so no normal student CBT selection can start.
- Add a safe bulk review queue with reviewer assignment, audit history, import preview, validation, deduplication and staged publish. Publish only records with verified content and legitimate rights.
- Build real coverage by exam, subject, year and question type; historical archive coverage from 2010 onward remains unbuilt/unverified. Do not claim a year is available unless the live bank has published questions for it.
- After publishing a verified batch, test JAMB four-subject flow, single-subject flow, WAEC/NECO selection, time limits, explanations, result persistence, allowances, offline attempt sync and abuse/rate limits using real student and premium accounts.

#### P1 — Education platform pages
- Verify and refine the public home page, examination catalogue, exam-preparation guide, JAMB/WAEC/NECO guides, CBT, Question Bank, question sources, Learn, textbooks, textbook reader/share, study plan, practice history, student tools, rewards, games, live classes/room, tutor dashboard, student dashboard and admin dashboard.
- Produce and fact-check the 80 planned textbook volumes, write complete chapters, create downloadable PDFs, confirm copyright/licensing and premium/free entitlements. The planned volume count is not completed textbook content.
- Finish PWA install/offline question packs, background sync and physical Android tests. Verify data integrity when offline attempts are reconnected.
- Test student, tutor and admin role boundaries, learning analytics, goals, reminders, streaks and adaptive recommendations with separate accounts.

#### P1 — CLOVEN AI, Atlas and Combo
- CLOVEN AI: verify live Edge Function/model provider, chat, image/file/vision inputs, history, quota reservations, free/premium access, abuse protections, usage billing, saved work and central auth. Complete Android/mobile tests and all AI dashboard, pricing, guide, blog and membership links.
- Atlas: browser-test first-party resource search and live web provider fallbacks; monitor provider errors, rate limits, source links and result quality. Verify Atlas Search and Atlas AI dashboard share one valid configuration and handle no-web-results gracefully.
- Combo: browser-test its real dashboard design, Student and CLOVEN panels, independent allowances, all membership states and central account sign-in/out. Test payment callback/webhook and expiry before claiming paid membership is reliable.

#### P1 — business, marketplace and community services
- Student Connect/community: two-account tests for connection requests, private messages, notifications, blocking, reporting, moderation, privacy and abuse controls; complete groups and Q&A.
- Marketplace/shop: product catalogue, vendor onboarding, checkout, payment ledger, fulfilment, delivery, courier status, refunds, chargebacks, settlement and order notifications.
- AJOORA: contributions, circles, schedules, payout approvals, failed payments, reconciliation, member access, fraud prevention and admin audit.
- Business Centre, Upreneur, opportunities, referrals, creative services, social media, airtime/data/payments, HOST, campus/school, team, support, Concord and Nexus: verify each service's distinct page, business rules, navigation, role access, payments (where relevant), forms and mobile experience. Remove or redirect duplicate/placeholder hostnames that do not have a real product page.
- Blog/News: validate article quality, current dates, sources, categories, sitemap, search metadata, canonical URLs, structured data and editorial workflow.
- Scholarships: verify sponsor URLs, search/filter, application tracker persistence, eligibility wording, external links and mobile appearance. Add a trusted, maintained source feed before advertising current open scholarships.

#### P1 — design, accessibility and content
- Apply page-specific professional templates rather than repeating one hero/cards pattern. Maintain coherent ORYNQIA branding while giving education, AI, marketplace, community and finance services their own appropriate layouts.
- Add genuine contextual photography, original illustrations/diagrams and product screenshots where they explain a feature; optimize local image assets, sizes, responsive crops, alt text and loading. Verify third-party image availability and licenses.
- Audit every shared header, logo, favicon, navigation item, footer, account link, empty/error/loading state and call-to-action. Check contrast, keyboard use, focus states, headings, form labels, reduced motion and small screens.
- Improve plain-language explanations and onboarding so new users understand what each service does, what is free/paid, what data is saved and what action to take next.

#### P0/P1 — security, reliability and operations
- Enable Supabase leaked-password protection; finish a per-function review of SECURITY DEFINER RPCs and grants, RLS policies, views, triggers, storage buckets, Edge Functions, service-role secrets and admin boundaries. Remove only confirmed unnecessary grants and test regressions.
- Enrol account owner MFA/2FA and recovery codes; review GitHub, Cloudflare, Render, Supabase and payment-provider access, least privilege, collaborator permissions, secret rotation and audit logs.
- Add monitoring/alerting for 4xx/5xx, Edge Function errors, payment mismatches, auth failures, failed deploys, suspicious traffic, database capacity and backup failures. Test restore and rollback procedures.
- Run dependency/security scans, secret scans, automated link checks, broken asset checks, route checks, browser console/network tests, accessibility and performance tests for every production hostname.
- Validate TLS/HSTS scope before enabling includeSubDomains; maintain WAF/rate limiting and CSP as a per-app tested rollout, not an unsafe blanket rule.
- Verify email SPF/DKIM/DMARC alignment and delivery, bounce handling, signup/confirmation/reset email links and domain reputation.

#### Acceptance gate
- Do not mark a service production-ready until its correct production host is known, latest code is deployed, key routes and links pass, mobile and accessibility checks pass, real account permissions work, payment workflows (if any) pass in test mode, no critical console/network errors remain, and backup/rollback/monitoring are in place.


## Question-review pipeline investigation and admin/CBT updates — 29 December 2026, 12:16 UTC

### Production database findings
- Supabase project `mekiuquhbnorwigijsqa` is healthy and contains 290 `exam_questions` rows.
- All 290 have `rights_status='original'`, but all 290 remain `verification_status='unverified'`; none are published, approved or currently CBT-eligible. Question source staging contains 0 rows and review assignments contain 0 rows. Question review audit contains 0 events, because no review transitions have been completed since the audit trigger was installed.
- Distribution: JAMB UTME 136; GCE 46; WAEC 26; NECO 26; NABTEB 26; Post-UTME 26; SAT 2; TOEFL 2. All 290 are unverified.
- 220 of 290 records are labelled with a year beyond the current calendar year 2026 (2027). These must be clearly treated as ORYNQIA-created practice sets for that target year, not represented as official 2027 past questions. Only 50 records are dated 2026. Do not relabel these as official historical examination papers.
- The live database currently has one administrator account. Review assignments therefore cannot yet provide independent multi-person sign-off until additional trusted subject reviewers are granted the admin/reviewer role. Do not bypass this limitation or invent second reviewers.
- The 290 existing items are not human-verified merely because their rights_status is original. The first 12 GCE Accounting examples inspected had plausible short MCQs and explanations, but this sample does not validate the entire bank or independently confirm all answer keys.

### Existing workflow confirmed
- Existing database quality triggers require adequate question wording, at least two non-empty options, a populated explanation, correct answer pointing to a populated option, reviewer identity/timestamp/notes for answer checks and approvals, source name, cleared rights and publication guardrails.
- Existing admin page already includes a paginated review queue, correction editor that resets the review stages, assignment controls, three review stages (content checked → answer checked → approved/published), import preview and audit history.
- Existing CBT server RPC correctly filters to published, approved, rights-cleared questions and protects answer keys server-side. The current no-question response is caused by zero eligible records, not evidence of an authentication or exam-selection failure.

### Changes committed
- `admin.html` commit `39aaa70ecc0aaab7dad242bb842f1ce61d08443b`: renamed and clarified the review panel; added live count tiles for total, unverified, content-checked, answer-checked, approved, published and CBT-eligible records; labelled ORYNQIA original practice items as not official past-paper questions and explicitly instructs reviewers to check syllabus fit, factual accuracy and answers; corrected stale ALOC admin copy that incorrectly claimed student CBT was already available.
- `cbt.html` commit `d09deedbf41d7f264a9a39d5255ac287a4a2e300`: corrected the empty-bank message to state that the blocker is bank-wide and not caused by the user's subject selection; states that no exam is started and allowance is not consumed if no questions are returned.
- Render production service accepted both commits; first deployment was building and second queued at 12:15 UTC. GitHub Actions deploy workflow run 136 was queued; validation run 161 was pending at this checkpoint. Verify completion before calling changes live.


- Additional read-only structural QA scan: all 290 have question text and explanations meeting the minimum length; all have at least two non-empty options; all stored answer letters point to a non-empty option; all have source labels; none have uncleared rights statuses; and no exact duplicate groups were detected within the same exam/year/subject. This is structural validation only and does not prove subject accuracy, syllabus alignment, source ownership, or that the answer key is correct.

### Required next steps
1. Complete a structured question-by-question review of all 290 records, checking syllabus alignment, exam/year label, ambiguity, option quality, answer key and explanation against trusted subject references. Do not bulk-approve.
2. Obtain trusted subject reviewers for independent answer-key verification and establish reviewer permissions before claiming a multi-reviewer process.
3. Confirm year metadata and keep future-year ORYNQIA practice distinct from official past papers. Historical question imports need provenance and verified rights evidence.
4. Complete a small, human-reviewed pilot batch in one subject first. Test the admin workflow and audit trail, then test the published pilot through the student Question Bank and secure CBT RPC using a real test account.
5. Only after that pilot passes, expand subject by subject and exam by exam. Do not remove the CBT publication gate or expose answer keys.


## Atlas live web search repair — 29 December 2026

- Investigated production Supabase Edge Function `atlas-search` and its logs. Requests were returning HTTP 200, but all live web providers were failing, causing the function to return only first-party ORYNQIA resources. Logs showed the Google relay returned HTTP 401, Bing RSS and DuckDuckGo returned no parseable results. This explains why users saw zero independent web sources despite ORYNQIA resources appearing.
- Fixed the Bing RSS parser (the dynamic RegExp escaped whitespace character classes incorrectly), added Yahoo RSS as an additional fallback, expanded DuckDuckGo HTML parsing with HTML/Lite endpoints and multiple result-link patterns, and retained Serper/SerpApi as preferred providers when their secrets are configured. Deployed `atlas-search` Edge Function version 17, then added tutor-specific first-party resource matching and deployed version 18.
- Updated `atlas.html` commit `8b4bdc4ca58b9700e2ffb8f8ba9e0ff032661e5e` to distinguish genuine live-web sources from ORYNQIA first-party pages, count each category correctly, show first-party resources separately, and provide a clear degraded-state notice when no live provider works. Added Tutor Studio as a matching ORYNQIA resource for tutor/teacher/teaching queries.
- GitHub Pages deployment and validation workflows were queued for the frontend commit at the time of this note. The function is deployed, but a fresh end-to-end browser test of a live web query is still required to confirm the new Yahoo/Bing/DDG fallbacks return sources from the production network. Do not report live web search as fully verified until this succeeds.
- If all public fallback engines remain blocked by provider/network restrictions, configure a valid `SERPER_API_KEY` or `SERPAPI_API_KEY` in Supabase Edge Function secrets. Never put either key in frontend HTML or browser JavaScript.


## Scholarships visual repair, CBT publication status and Atlas provider dependency — 29 December 2026

- Scholarships page: the live purple/pink appearance came from the shared `orynqia-experience.js` dashboard theme being applied globally to non-dashboard pages, with the default `Anime Dream` theme. Scoped this preference to actual dashboard/admin/workspace filenames only; remapped legacy Anime Dream/Light Candy preferences to the restrained Ocean Glow option for dashboards. Public directories and landing pages now retain their own authored palette.
- Scholarships homepage: replaced the large cartoon SVG hero with a free Unsplash campus/classroom photograph (Vitaly Gariev, Unsplash), added a restrained caption panel, and refined the existing navy/teal/white palette, spacing, shadows, responsive image crop and buttons. Added a cache-busting version to the shared experience script on the Scholarships page.
- Shared help controls: reduced the tour control to a smaller navy/teal ORYNQIA button and removed the duplicate black floating support pill, which previously crowded the bottom-right corner.
- CBT: live database query confirms exactly 290 question records; all 290 remain `verification_status='unverified'`, `rights_status='original'`, and `is_published=false`. There are currently zero approved, published or CBT-eligible records. Updated the student-facing bank-wide blocker to explain this precisely, assure students no attempt/allowance is consumed, and link to exam-preparation guides. No question records were bulk-approved: academic answer checking and content review must happen before publication.
- Review capacity: current Supabase profile/role check found only one administrator. Independent multi-reviewer sign-off will require additional authorised subject reviewers or an explicitly documented admin-led verification policy.
- Atlas: Supabase `atlas-search` Edge Function reports version 18 and includes Serper/SerpApi server-secret support plus public Bing/Yahoo/Google-relay/DuckDuckGo fallbacks. The available connected Supabase tools do not expose Edge Function secret creation/update, and no API key was supplied. To activate a paid/reliable provider, add `SERPER_API_KEY` or `SERPAPI_API_KEY` directly in Supabase Dashboard > Edge Functions > Secrets; never commit it or send it in frontend code. Production end-to-end live-search verification remains outstanding because this workflow has no function-invocation/browser-testing action.
- GitHub Pages commits: Scholarships visual refresh `4eb60948c91660cad28bbacaf59cb73cdd6fa594` plus cache-bust `f0ccd93ecb4ce7ed714afe358305975572cf3891`; shared experience theme guard `67df5456a4546e1f70037f752157329b5f2da3df` and syntax/path correction `ea8cc6e30c556aa35366b7c3c8ab07463c71da10`; CBT message `8e7e9337b6d905f71c7aa1b8c013b1dbc62984d3`. Latest deployment and full browser smoke tests still pending.


## AI-assisted question QA workflow — 29 December 2026

- Created migration `add_ai_assisted_question_quality_reviews`: private admin-only `exam_question_ai_reviews` table with per-question AI status, content/answer/subject scores, answer agreement, suggested key, findings, explanation suggestions, model and audit timestamps. RLS enabled; only administrators can read/manage review results.
- Deployed Supabase Edge Function `ai-question-review` version 1 with JWT authentication, explicit admin-role check, server-side GROQ_API_KEY (preferred) or OPENAI_API_KEY fallback, maximum 10 questions per run, independent answer-solving prompt, structured JSON validation, and persisted results. Function never updates `exam_questions`, never marks verification stages, and never publishes. API keys are read only from Supabase secrets and are not sent to the browser.
- Updated `admin.html` commit `4e7b14425d1acef4f6b049c81d19aff02d53f2fd` with an ORYNQIA AI Academic QA panel: run a first-pass review of up to five questions using current exam/subject filters, refresh and inspect findings, independent solution, suggested answer and optional explanation. This is advisory; AI cannot confirm rights, provenance or replace final academic approval.
- Existing manual staged review and publication safeguards remain in place. As of the post-migration database check, 290 questions exist, 0 are CBT-eligible, and 0 AI reviews have run. No questions were auto-approved or published. The function has been deployed, but an authenticated admin end-to-end run is still required to confirm configured AI provider secrets and actual model response; GitHub validation and Pages deployment for the admin UI commit were still in progress.
- Next: open Admin → Question review & publication control → Run AI first-pass review; inspect all findings, correct flagged records, complete content and answer checks, confirm original authorship/rights, then use the existing final approval button. Start with one subject and a small batch, then test student CBT after the first safe batch is published.

- 29 Dec follow-up: Added append-only `exam_question_ai_review_history` with admin-only RLS and deployed `ai-question-review` version 2. Each AI review now records immutable history in addition to the latest-per-question summary; admin UI reads the history table. Admin UI commit: `66a695a2679ad381b193f20a02030d80df69760e`.
- Current verification: GitHub Pages deployment for the prior admin UI commit `4e7b144` passed; the newer history-display commit still requires its own deployment check. Supabase function `ai-question-review` is ACTIVE version 2 with JWT verification enabled. The project database currently has 290 questions, 0 published, 0 approved, and 0 AI reviews. All 290 are tagged as original but remain unverified. The initial five-question Literature batch references a user-supplied study text, but the source text itself was not found in the Library search; these items must remain unpublished until the referenced text is available and their factual answers can be checked. AI provider secret availability and an authenticated admin invocation have not yet been verified; do not describe the agent as end-to-end tested until that happens.

- 29 Dec continuation: Improved the AI QA result cards in `admin.html` to fetch and display the original question, all answer options, stored answer, current explanation, source/provenance fields, rights and verification status alongside AI scores, independent solution, findings and suggested explanation. This is display-only; it does not alter question records or publication state. Commit `7736a574166efa090b4baff1b43c66c5ad54f17a`. Validation and Pages deployment workflows were queued immediately after commit; check their final results before calling this revision deployed.
- Question-bank audit: all 290 records remain unpublished and `unverified`; 0 approved and 0 published. The records have question text, stored answers, explanations and source names, but all 290 lack a source URL. This is not proof of copyright permission or original authorship. AI QA can check academic quality, but rights/provenance must be resolved before publication. The bank includes mixed examination/year/subject records; do not describe 2027 practice items as official past questions.

- 29 Dec immediate follow-up: Fixed AI review queue selection so each run excludes questions already recorded in `exam_question_ai_reviews`; this prevents the first batch from being re-reviewed forever. Deployed `ai-question-review` Edge Function version 3 (ACTIVE, JWT verification ON). Added an admin control to process the remaining queue sequentially in batches of five (up to 290 questions per run), with progress, failure handling, and refresh of the review cards. Admin commit `98cc85671421297664be78b477fe7f46758380f3`. GitHub validation, Pages deployment and Pages build were still in progress at the time of this entry.
- No AI reviews have yet been recorded. The database remains 290 total / 0 AI reviewed / 0 approved / 0 published. Function code requires a configured server-side `GROQ_API_KEY` or `OPENAI_API_KEY` and an authenticated admin JWT; no live authenticated invocation or secret-presence check has yet been completed. The user must run the batch control from their signed-in admin session after deployment. All 290 records are tagged `rights_status=original`, but all 290 have an empty `source_url`; this metadata is not independent evidence of authorship or reuse rights. Therefore do not approve/publish solely based on AI review.

- 29 Dec CBT correction: Corrected the dedicated `Wounds to Wings` Literature-in-English practice mode to JAMB UTME **2027** only. The CBT mode label and student-facing instructions now explicitly say JAMB 2027; the general examination-year selector includes 2027; selecting this dedicated mode locks the examination to JAMB UTME and requests `p_year=2027` from the secure `start_cbt_exam` RPC. Removed the prior hard-coded 2026 selection. Commits: `feb3a8bbf4f3522192e5b952dcb33167499a2867`, `b98464072833041e10cc4aa72a3fd9c789c2498a`. Validation and Pages deployment for the latest commit are pending at time of writing.
- This is a code correction only; live student testing must confirm 2027 questions are available and published. It does not imply the full question bank has passed review or that general CBT is open.


## 2026-12-29 — External question connectors and QA pipeline follow-up

- **ALOC Edge Function:** deployed as version 22 (ACTIVE; JWT verification ON). Fixed the duplicate `url` declaration that caused the version-20 startup failure. Added an administrator-only `stage: true` path that writes fetched records to `question_source_staging`, deduplicates by provider/external ID, and keeps all records unpublished with `rights_status=unverified`. ALOC source code is tracked at `supabase/functions/aloc-questions/index.ts`.
- **SDASH Edge Function:** deployed as version 17 (ACTIVE; JWT verification ON). Updated CORS to support approved ORYNQIA subdomains including the main admin origin. Added the source file at `supabase/functions/sdash-questions/index.ts`. Its preview/staging path keeps fetched records unpublished and rights-unverified.
- **Admin controls:** added SDASH preview and private-staging controls, plus ALOC preview and private-staging controls, to `admin.html`. The current GitHub Pages deployment for commit `ff6da4e48273331bfb2ccbfb9e4efe74737850ca` completed successfully; account/service validation also passed.
- **AI Academic QA:** `ai-question-review` remains ACTIVE (version 3; JWT verification ON). It is advisory only and does not approve or publish questions. The provider secret must be configured as `GROQ_API_KEY` or `OPENAI_API_KEY` in Supabase Edge Function secrets. Secret values are not exposed in this roadmap or frontend.
- **Live database check:** 290 question-bank records; 0 AI review rows; 0 AI review-history rows; 0 published questions; 0 external staging rows at the time of the check. No AI review batch or new external fetch had been run after the latest deployments.
- **Remaining operational step:** use the signed-in administrator session to run the first AI batch and the ALOC/SDASH preview or staging request. External content remains private and unpublished until licensing/reuse rights and academic checks are evidenced and an administrator approves it. ALOC had successful requests on an earlier function version, but version 22 still needs a post-deployment authenticated smoke test. SDASH key presence and a live upstream request are not yet verified.


## 2026-12-29 — JAMB 2027 Wounds to Wings expansion and question allowances

- Confirmed the existing Wounds to Wings PDF is stored privately in bucket `study-pdfs` at `jamb-2027/Wounds-to-Wings-PDF.pdf` (about 38.6 MB). The matching `study_materials` row is currently `published=true`, `is_premium=true`, but both `rights_status` and `verification_status` are `unverified`. The secure `question-pdf-access` function correctly excludes it from the catalogue and refuses download until rights and academic verification are approved. Do not bypass this gate or sell/distribute the full PDF before rights are evidenced.
- The 2027 Literature-in-English bank currently has 20 Wounds to Wings-attributed original practice records; all 20 are unpublished and unverified. The wider 2027 Literature-in-English set has 32 records total, all unpublished. The 20 Wounds to Wings records have a mix of free/premium access labels, but those labels do not make them accessible while publication checks remain pending.
- Only one PDF object currently exists in the private `study-pdfs` bucket: the 2027 Wounds to Wings file. No previous-year PDFs are currently stored in that bucket. Do not invent a historical archive or claim those PDFs have been added.
- Existing server-enforced CBT allowances were verified in `get_my_question_allowance`, `start_cbt_exam`, `sync_offline_cbt_attempt` and the question-allowance trigger: Free 10 total; Student 500 per 30-day membership; Premium 2,000 per 30 days; Pro 5,000 per 30 days; Premium Annual unlimited during its 365-day term. The pricing page already displays these caps. Updated the CBT page intro to state these caps and to explain that Wounds to Wings resources are pending reuse-rights clearance and academic approval. Commit: `a80631b90c7bccfcbb6d9ad182c74e58341cc4bf`.
- Existing Wounds to Wings SQL seed contains 20 newly written questions based on an excerpt of the user-supplied text. The database also contains repeated generic Literature questions from earlier seed batches; these must be deduplicated before any large expansion. The 10,000-question target must be met with genuinely distinct, text-grounded items, answer-key validation, explanations, difficulty/topic tagging and review—not repeated templates.
- **Next gates:** obtain explicit confirmation that the user owns the copyright or has written commercial distribution rights for the full Wounds to Wings PDF and derivative study materials; implement a controlled PDF extraction/generation/review workflow; prepare previous-year PDFs only from licensed/permission-granted sources; add separate one-time purchase products only after pricing and fulfilment design is verified. Existing memberships already monetize eligible premium question access and PDFs after approval; do not introduce an unverified price or bypass Paystack verification.


- **Safety correction after the audit:** the Wounds to Wings `study_materials` record has now been set to `published=false` while `rights_status=unverified` and `verification_status=unverified` remain. The 38.6 MB source file remains safely in private storage; no content was deleted. This prevents the catalogue from presenting an uncleared commercial PDF as published. It can be republished only after documented commercial reuse rights and academic review are recorded.


## 2026-12-29 — Wallet rebuild and security review

- Replaced the retired `wallet-site/index.html` placeholder with a responsive authenticated read-only wallet overview. It reads only the signed-in user's `wallet_accounts` and `wallet_transactions` records through owner-scoped RLS; it displays the balance, transaction history, loading/error states and central ORYNQIA ONE sign-in handoff.
- Deposits, withdrawals and transfers remain paused. The `initialize-wallet-funding` and `verify-wallet-funding` Edge Functions currently return HTTP 410 (`WALLET_DISCONTINUED`) and were deliberately not re-enabled.
- Added proxied Cloudflare DNS for `wallet.orynqia.name.ng`, a Worker route, Worker root mapping to `/wallet-site/index.html`, and the wallet hostname to the central-auth allowed-origin list. These settings were re-read and confirmed.
- Added the wallet to the Circles directory with a “Rebuilding” status. Render deployment for commit `95042332c16be69815646aa6942a730a355fc2de` is confirmed live; GitHub Pages is a separate workflow.
- Wallet DB check: owner-only SELECT policies exist on `wallet_accounts` and `wallet_transactions`; authenticated users have no direct write policy. `credit_verified_wallet_funding` is executable only by `service_role`, not anon/authenticated. Four wallet-account rows and one wallet-transaction row existed at audit time; zero wallet transactions were verified.
- Supabase security advisor currently reports 26 authenticated-executable SECURITY DEFINER functions, 12 RLS-enabled tables without policies, and leaked-password protection disabled. The four exposed `admin_*` functions inspected all check `private.is_admin()`. The 12 no-policy tables remain deny-by-default and should not receive blanket policies. Leaked-password protection remains pending because no Auth-settings mutation tool was available.
- Live browser login and per-user wallet reads remain unverified; automated web fetch could not access the hostname after DNS/route setup. Do not enable stored-value, cash-out or transfer features until ledger/debit/refund/reconciliation controls, provider arrangements and Nigerian regulatory review are complete.


## Full financial wallet direction — Option B (29 December 2026)

- Product direction selected: partner-led Nigerian financial wallet. ORYNQIA is the customer interface/technology orchestrator; a CBN-authorised MMO must be the regulated issuer/custodian of customer funds under an approved contract. PSSP/switching gateway access alone is not sufficient to hold customer funds.
- Production deposits, withdrawals, transfers and stored-value money movement remain disabled pending legal review, verified partner licence/scope, contract, sandbox integration, compliance/security testing, partner certification and written go-live approval.
- Architecture and delivery gates: `docs/WALLET-FINANCIAL-PARTNER-ARCHITECTURE.md`.
- No production database schema or money-moving endpoint was changed as part of this design decision.


## ORYNQIA Wallet — partner outreach preparation (29 December 2026)
- Added vendor-facing partnership proposal: `docs/WALLET-FINANCIAL-PARTNERSHIP-PROPOSAL.md`.
- Added vendor-neutral technical/compliance RFP: `docs/WALLET-TECHNICAL-COMPLIANCE-RFP.md`.
- Paystack Dedicated Virtual Accounts are being evaluated strictly as an inbound collection option, not as independent authorisation for ORYNQIA to issue stored-value wallets or hold customer funds. Paystack's current documentation says DVA availability requires an eligible registered business that has completed go-live; financial-services/general-services categories require customer validation and express consent, and default DVA assignment is limited to 1,000 accounts per business, subject to review. Confirm current eligibility, classification, limits, fees and settlement directly with Paystack before implementation.
- No prospective partner has been contacted or selected. No live-money wallet functions are enabled. Next gate: legal/compliance review and provider responses, then sandbox-only technical design.


## ORYNQIA Wallet — CAC-pending preparation status (29 December 2026)
- Owner-confirmed business registration status: CAC registration pending. No CAC number or certificate is available to include in partner applications at this stage.
- Partnership proposal and technical/compliance RFP remain working drafts for internal review and non-binding discovery; do not submit formal onboarding applications as an already registered entity.
- Before formal provider onboarding, obtain CAC certificate and registration number, legal entity name, registered address, director/beneficial-owner details, business activity/object clauses as applicable, authorised signatory and official business contact details. Share personal/company documents only through verified provider channels and only as required.
- Confirm with Nigerian counsel whether the intended ORYNQIA Wallet operating model, company objects and business registrations are sufficient, and whether additional licences, approvals, agent/distributor registration or outsourcing controls apply.
- Prepare a concise product flow, funds-flow diagram, data-flow diagram, risk/control matrix, financial projections, customer support/complaints process, privacy notice and draft customer terms for partner review.
- Paystack DVA assessment is separate from wallet licensing: request written confirmation of merchant eligibility, business-category treatment, DVA allocation limits, customer-validation/consent, settlement destination and whether the proposed use is supported. Do not assume a DVA permits ORYNQIA to hold or issue stored-value balances.
- No partner has been contacted or selected; no live-money endpoints or real-money services are enabled. Formal applications and production integration remain gated on CAC issuance, legal review, partner due diligence and written approvals.
