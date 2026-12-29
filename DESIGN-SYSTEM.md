# ORYNQIA ecosystem design standards

## Purpose
Build a coherent family of commercial-quality websites. The ecosystem should feel designed by a professional product and brand team, not assembled from repeated generic AI templates.

## Non-negotiable design principles
- Give every product a recognisable visual identity. Shared ORYNQIA marks, account conventions and accessibility rules do not mean every site must use the same layout.
- Use familiar website conventions: clear header and navigation, meaningful page hierarchy, readable content widths, predictable forms, restrained calls to action and useful footers.
- Choose colour palettes deliberately. Use a primary, secondary, accent, surface, text and border colour; check contrast for every state.
- Use typography with purpose. Editorial pages may use a restrained serif for headlines; application interfaces should favour highly legible sans-serif typography. Do not mix typefaces without a clear hierarchy.
- Prefer real product content, useful screenshots, diagrams and contextual photography over decorative emoji grids, arbitrary gradients, oversized empty hero panels or repeated icon cards.
- Use page-specific compositions. A marketing homepage, pricing page, account page, student dashboard, admin console, article, checkout and support page each need a layout appropriate to their job.
- Keep motion subtle, purposeful and respectful of prefers-reduced-motion.
- Make mobile layouts first-class, including touch targets, navigation, forms, tables, dialogs and long content.
- Do not introduce placeholder statistics, fake testimonials, invented course/question coverage or claims unsupported by live data.

## Ecosystem identity
- **ORYNQIA Education:** deep navy, royal blue, white and soft gold, supported by calm neutral surfaces. The tone should be credible, academic and welcoming.
- **CLOVEN AI:** midnight navy, deep violet and electric blue with restrained violet highlights. The tone should be a focused, premium academic software product.
- **ORYNQIA Combo:** dark navy, muted teal, warm off-white and a small amount of muted gold. The tone should feel like a considered premium membership combining two products.
- **Marketplace and entrepreneurship:** forest green, cream, charcoal and muted gold. Emphasise trust, clear product information and commercial actions.
- **Community and social learning:** warmer, approachable surfaces with clear identity, privacy and moderation states.

## Component and interaction standards
- Keep shared header/logo behaviour, account entry points, focus states, button semantics, form labels and footer conventions consistent where appropriate.
- Use clear active, pending, expired, disabled, loading, success and error states. Never make a payment or membership state depend only on decorative colour.
- Keep pricing, allowances, expiry dates and eligibility sourced from the actual product configuration/database. Avoid hardcoded claims that can drift from backend rules.
- Preserve existing Supabase authentication, RLS, payment verification, user data and business rules during visual changes.
- Do not expose secret keys or authentication tokens in query strings, logs, analytics or persistent UI. Cross-subdomain session handoff must use a reviewed, short-lived, single-use server-mediated mechanism before changing the existing flow.

## Delivery and acceptance
A page is not production-ready because it renders or its HTML validates. Check:
1. Correct content, title, canonical URL and navigation destinations.
2. Logo/header/footer and all internal/external links.
3. Desktop, tablet and narrow mobile layouts.
4. Keyboard navigation, visible focus, contrast and reduced-motion behaviour.
5. Loading, empty, error, offline and permission-denied states.
6. Authentication, ownership and role restrictions against real test accounts.
7. Payment initiation, provider confirmation, webhook idempotency, fulfilment, expiry and refunds in test mode before live money is enabled.
8. Browser console/network errors and deployment status.
9. No unsupported claims, placeholder data or misleading "complete" labels.

## Change discipline
- Audit the existing page and its dependencies before editing.
- Prefer small, reviewable commits and preserve working business logic.
- Do not replace or duplicate tables, policies, payment functions or identity flows without checking the existing implementation.
- Record the exact commit and workflow result. Mark live only after the deployment is confirmed; mark end-to-end verified only after the relevant real workflow has been exercised.
