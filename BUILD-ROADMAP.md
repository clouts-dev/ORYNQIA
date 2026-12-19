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
