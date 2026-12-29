# ORYNQIA development session status — 29 December 2026

## Completed in this session

### CBT startup
- Deployed `ai-generated-cbt` Edge Function version 3.
- Fixed a concrete response-helper scope defect: the JSON response helper previously referenced a request-scoped CORS header object before that object existed in scope. It now closes over the CORS headers created for each request.
- JWT verification remains enabled.
- This fixes the identified code defect, but a signed-in, end-to-end student CBT attempt still needs live browser verification. If the next attempt fails, capture the displayed HTTP status/message and the corresponding Edge Function logs.

### Wallet Operations
- Added the Cloudflare Worker route so `wallet.orynqia.name.ng/operations.html` maps to `/wallet-site/operations.html`.
- Added a read-only Wallet Operations dashboard and an administrator menu link.
- Render deployment for the dashboard is live.
- Added server-side administrator-only Edge Functions:
  - `wallet-operations`: read-only wallet/account/transaction snapshot.
  - `wallet-control-plane`: reconciliation intake, exception classification, approval requests and audit history.
- Added database tables:
  - `wallet_reconciliation_runs`
  - `wallet_reconciliation_items`
  - `wallet_approval_requests`
  - `wallet_audit_events`
- All four tables have RLS enabled. Direct SELECT privileges are denied to `anon` and `authenticated`; server-side service role access is required.
- Audit events are insert/select only for service role; update/delete grants are revoked.
- Approval review enforces a different administrator from the requester. Decisions are audit records only and do not execute financial actions.
- Dashboard displays statement lines, match states and exceptions.
- Updated `business-payments` Edge Function to remove the misleading ₦1,000 wallet-activation prompt; it now clearly returns a paused-services response and explicitly warns users not to send activation funds. The function remains JWT-protected and financial services remain disabled.
- Render deployment for commit `67ee48ffe5f9a11c6964b01bbb3d3049f12f4e51` is live.
- Cloudflare Worker deployment `77925125-4165-45f6-976c-5627840d60d6` is active.

### Shared design foundation
- Updated the shared ORYNQIA brand stylesheet typography defaults to use an Inter/system font stack.
- The Cloudflare Worker injects the shared brand stylesheet into most ORYNQIA HTML pages that do not already include it.
- This is a shared foundation, not proof that every page has a unified template. Several services retain distinct layouts and dark/light palettes; One auth and Ajoora are excluded from the generic stylesheet injection. A full page-by-page design migration and visual QA remain outstanding.

## Question bank audit

Database audit of `public.exam_questions`:
- 290 rows across 8 exam labels and 38 subjects.
- 70 rows are dated 2026; the remaining 220 are dated 2027.
- Earliest year currently present is 2026; there are no rows for 2010–2025.
- Existing rows are marked `rights_status='original'` and sourced as ORYNQIA original practice material (including some user-supplied study-text practice), not as licensed official past papers.
- Therefore the promised 2010–2026 official past-question archive is not complete and must not be represented as complete. Do not relabel original practice questions as official past questions.
- Next data step: ingest verified, rights-cleared question sets with exam, year, subject, source/provenance, answer key and explanations; route through question review before publication.

## Security findings still open

Latest Supabase security advisor reports:
- 26 SECURITY DEFINER functions executable by authenticated users. These require per-function review; do not blanket-revoke because some may be intentional and guarded.
- 16 RLS-enabled tables with no policies. The 4 new Wallet control tables are deliberately service-role-only with no client grants; 12 findings predate this work and need ownership/access-model review.
- Leaked-password protection remains disabled and needs to be enabled in Supabase Auth settings.
- The live signed-in student CBT flow and signed-in administrator Wallet Operations flow still require end-to-end verification.

## Financial safety boundary

Wallet deposits, withdrawals, transfers, dedicated-account issuance and any stored-value movement remain disabled. No production money movement was enabled. Partner licensing, CAC/legal review, provider contract, sandbox/UAT and written go-live approval remain prerequisites.

## Next work
1. Verify CBT startup in a real signed-in browser session and inspect Edge Function logs if needed.
2. Verify Wallet Operations route and admin data load in a signed-in admin browser session.
3. Exercise reconciliation run creation, matched/mismatched line recording, audit append and two-person approval with test records.
4. Review all 26 SECURITY DEFINER functions and the 12 pre-existing no-policy tables individually.
5. Enable leaked-password protection.
6. Complete a page-by-page design migration and responsive/accessibility QA.
7. Build and license-clear the 2010–2026 past-question corpus before bulk import.


## Follow-up fixes — 2026-12-29 evening

- Atlas AI search function: production logs showed a startup syntax error caused by a duplicate `searchDuckDuckGo` declaration. Removed the duplicate and deployed `atlas-search` version 19 (ACTIVE). A fresh authenticated browser research run is still required to verify provider availability and the answer-generation path.
- Wallet administrator API: production logs showed `wallet-operations` returning HTTP 401 at the Edge Function gateway before its own handler ran. Deployed `wallet-operations` version 2 and `wallet-control-plane` version 5 with gateway JWT verification disabled only because both handlers explicitly validate the bearer token with Supabase Auth and independently enforce the administrator role. No anonymous access to financial data or admin actions is granted by the handlers.
- Wallet activation onboarding: created `public.wallet_activation_requests` with RLS enabled and no anon/authenticated table privileges; service role only. Deployed `wallet-activation` version 1. Customer Wallet now has a request-review CTA and status display; admin Wallet Operations includes a review queue with outcomes limited to onboarding review. Clearing a request does not activate a spendable balance or enable deposits, withdrawals, DVA or transfers.
- ORYNQIA Pay page now links directly to Wallet activation and clarifies the readiness-review path.
- Render static-site deployment for commit `951a82ede7e48349b1f6549833a30d173720303d` is LIVE.
- Wallet DNS currently has a proxied CNAME to `orynqia.onrender.com`; Cloudflare Worker route `wallet.orynqia.name.ng/*` is present, and the deployed proxy maps `/` to `/wallet-site/index.html` and `/operations.html` to `/wallet-site/operations.html`. Render reports the static site deployment LIVE. However, external HTTP checks from this session could not resolve the domain, so the user's reported browser timeout is not yet confirmed fixed at the public edge. Do not report the Wallet URL as verified until a browser-side check succeeds.

## ORYNQIA Rewards and CBT reliability update (2026-12-29)

- Rebuilt `rewards.html` with a responsive, cleaner interface and moved sign-in/sign-up routing to the central ORYNQIA ONE portal.
- Removed the obsolete ₦1,000 wallet-funding prerequisite from the Rewards page. The Wallet remains a read-only preview; referral participation must not be blocked by wallet activation.
- Updated the `referral_profiles` insert RLS policy so a signed-in user can create only their own referral profile, with `referred_by IS NULL` and a constrained referral-code format.
- Confirmed `attach-referral` is active at version 18 and no longer checks Wallet activation before attaching a direct referral.
- Updated `request-referral-payout` to version 13; it no longer requires Wallet activation/funding. It still checks the active programme, minimum withdrawal and approved commission balance. Payout requests remain manual admin-review records; no automatic transfer is performed.
- Existing Admin page includes referral commission approvals, payout review, and programme settings. Admin marking a request paid is a record update, not a money-transfer instruction.
- Render static site deploy for commit `ab642de88a8574887adf13b85cab6dc5631c222e` is LIVE.
- Updated `ai-generated-cbt` to version 19. A Groq HTTP 429 now falls through to the configured OpenAI provider instead of returning immediately. If neither provider can complete generation, the function reports the retry window and preserves the no-allowance-consumed behavior. The allowance RPC remains after question generation and validation.
- End-to-end signed-in browser testing for Rewards and AI CBT is still pending. OpenAI fallback availability depends on API billing/credits being active; a separate key does not create credits.

