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
