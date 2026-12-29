# ORYNQIA Wallet — Full Financial Wallet Partner Architecture

Status: Design only; not approved for real-money operations.
Decision: Option B — partner-led financial wallet.
Production money movement: DISABLED.

## 1. Executive decision

Build ORYNQIA Wallet as a financial-services interface and orchestration layer integrated with a Nigerian CBN-authorised financial institution or Mobile Money Operator (MMO). The licensed partner must be the regulated issuer/custodian of customer funds and must own the regulated account, KYC/AML decisioning, safeguarding/pool-account arrangements, settlement and regulated payment operations, as applicable to the agreed licence and programme.

ORYNQIA should not receive, pool, safeguard, lend, transfer or represent itself as holding customer funds unless Nigerian regulatory counsel and the CBN-authorised partner confirm in writing that the proposed structure and ORYNQIA's role are permitted. ORYNQIA's database ledger is an operational mirror/sub-ledger for reconciliation and user experience; it is not the legal source of funds or a substitute for the partner's books.

## 2. Regulatory design constraint

The CBN's published payment-provider categorisation distinguishes:
- Mobile Money Operator (MMO): e-money issuance, wallet creation/management and pool-account management.
- PSSP: payment gateway/portal processing, payment-solution/application development, merchant-service aggregation and collections.
- Switching and Processing: switching, card processing, clearing/settlement agent and non-bank acquiring activities.

The CBN's published categorisation circular states that only MMOs may hold customer funds; other categories may not. A payment gateway contract alone is therefore not enough to support an ORYNQIA customer stored-value wallet. Confirm current rules and the partner's exact licence/scope directly with the CBN and Nigerian financial-regulatory counsel before contracting.

Official references:
- CBN Payment Service Providers register: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- CBN licensing categorisation circular: https://www.cbn.gov.ng/Out/2020/ccd/categorization%20of%20psps.pdf
- CBN AML/CFT supervisory information: https://www.cbn.gov.ng/supervision/AML-CFT/

## 3. Recommended operating model

### Partner-led / sponsor MMO model
1. Customer signs into ORYNQIA ONE.
2. ORYNQIA sends a server-to-server onboarding request to the contracted MMO.
3. MMO performs or controls KYC, sanctions/PEP screening, risk tiering, account issuance and ongoing monitoring.
4. The partner issues the regulated wallet/account identifier and holds/safeguards the funds under its approved arrangement.
5. ORYNQIA displays partner-confirmed balances and transactions, clearly naming the regulated partner and explaining who holds the funds.
6. Deposit, transfer, merchant-payment and withdrawal requests are submitted to the partner through authenticated server-side APIs.
7. ORYNQIA updates its operational ledger only from authenticated partner events or transaction-status queries; never from a browser callback or client-supplied success flag.
8. Daily and intraday reconciliation compares partner statements, balances, settlement reports and ORYNQIA journal entries. Differences enter a restricted suspense queue and alert finance/compliance staff.

### ORYNQIA's role
- Customer interface, product experience and service integration.
- Authentication federation through ORYNQIA ONE.
- Transaction initiation only within the contracted/approved role.
- Consent capture, transaction receipts and support case routing.
- Double-entry operational sub-ledger and audit trail, reconciled to partner records.
- Fraud signals and risk telemetry shared with partner under contract and privacy law.

### Partner's role (must be confirmed in contract)
- Regulated account and e-money issuance/custody.
- KYC/KYB policy and verification, sanctions/PEP screening and risk tiering.
- AML/CFT monitoring, regulatory reporting and suspicious-transaction escalation.
- Customer-funds safeguarding/pool account and settlement.
- Payment rails, bank transfers, cash-in/cash-out where authorised.
- Regulated dispute handling, complaints escalation and transaction reversals.
- Regulatory returns, audit access and operational resilience.

Do not assume every MMO offers every rail or product. Confirm precise product scope, licence, integrations and responsibilities in writing.

## 4. Product capabilities (only after approval and partner certification)

- Customer wallet/account onboarding and KYC tier status.
- Partner-issued account number / virtual account where offered.
- Bank transfer and card funding (subject to partner support).
- Wallet-to-wallet transfers only if specifically approved by partner and in scope.
- Merchant payments to ORYNQIA services and approved third-party merchants.
- Bank withdrawal only through partner-authorised rails and limits.
- Transaction history, downloadable statements and receipts.
- Refunds, reversals, failed/pending transaction handling and disputes.
- Limits by KYC tier, velocity, risk score, transaction type and channel.
- Device/session management, transaction PIN or step-up authentication where partner requires.
- Freeze, restrict, close and escalation workflows.
- Customer support, complaint status and service-status messaging.

No savings, interest, credit, overdraft, investment, FX, remittance or deposit-taking claims are in scope unless separately authorised and approved.

## 5. Provider selection and due diligence

Do not select a provider on brand recognition alone. Obtain documentary evidence for:
1. Exact CBN licence category, legal entity name, licence status and permitted activities.
2. Written confirmation that the provider can sponsor the intended wallet, issue/hold customer funds and support each requested rail.
3. Whether ORYNQIA may be a programme manager, technology provider, distributor, agent or merchant aggregator under the proposed arrangement; obtain partner legal/compliance approval.
4. Account ownership, customer terms, safeguarding/pool-account model, insolvency treatment and settlement flows.
5. KYC/KYB, BVN/NIN handling, sanctions/PEP checks, tiered limits and ongoing monitoring responsibilities.
6. API documentation, sandbox, webhook signing, idempotency, status enquiry, reversal/refund, statements and reconciliation.
7. Transaction fees, reserves, settlement timing, chargeback/dispute liability, minimums and termination/migration rights.
8. Availability SLA, incident response, business continuity, disaster recovery, data residency, subcontractors and audit rights.
9. Data controller/processor roles, retention, breach notification, cross-border transfers and deletion.
10. Customer support responsibilities, complaint timelines and escalation to partner/regulator.

The CBN register includes different categories. A PSSP or switching/processing provider may support collections/processing but must not be treated as the regulated holder of customer funds unless it separately has the relevant MMO authorisation and the proposed service is within scope.

## 6. Technical architecture

### Services
- Wallet Web UI: wallet overview, onboarding, KYC status, funding, transfers, merchant payments, withdrawals, statements, disputes.
- Wallet API/BFF: validates ORYNQIA ONE session, checks permissions, applies transaction limits and creates idempotent payment intents.
- Partner adapter: isolates each provider API, credentials, signature format, status codes and webhook model.
- Ledger service: append-only double-entry journal; no client writes.
- Webhook ingress: signature verification, replay protection, schema validation, idempotent event processing and durable event storage.
- Reconciliation worker: compares partner statements and transaction reports with internal journals; raises exceptions.
- Risk/compliance operations: restricted admin queue, case management, review trail, holds and escalations.
- Observability: immutable audit events, metrics, alerts, trace IDs and incident logs.

### Transaction lifecycle
created -> awaiting_customer_action -> submitted_to_partner -> pending -> succeeded | failed | reversed | refunded | disputed

- Client redirects and frontend callbacks are informational only.
- Partner webhook is authenticated, stored durably, and processed idempotently.
- If webhook is missing or ambiguous, query partner status server-to-server.
- Never mark a transaction successful solely from a browser return URL.
- Never permit a negative balance unless explicitly designed, contractually supported and approved.
- Reversal/refund is a new compensating journal entry, not deletion or editing of the original transaction.

## 7. Proposed database model

Keep regulated identity documents and full BVN/NIN data with the partner where possible. Store partner references and minimal status metadata only unless a documented lawful need and security assessment require more.

Proposed tables (illustrative; migration not applied):
- wallet_provider_configs — non-secret provider identifiers, environment and capability flags.
- wallet_customer_profiles — user ID, provider customer reference, KYC state/tier, consent version and timestamps.
- wallet_accounts — ORYNQIA user mapping, provider account reference, currency, status; no client-controlled balance.
- wallet_payment_intents — intent, type, amount, currency, fee, beneficiary/merchant, status, idempotency key, partner reference and expiry.
- wallet_journal_transactions — immutable journal header with source, external reference and timestamps.
- wallet_journal_entries — debit/credit postings, account code, currency and amount in minor units.
- wallet_provider_events — minimised event, signature result, event ID, received/processed timestamps and processing result.
- wallet_reconciliation_runs / wallet_reconciliation_items — statement batches, matched items, breaks and resolution.
- wallet_limits — approved per-tier/channel limits and effective dates.
- wallet_risk_cases — restricted compliance/fraud cases and disposition.
- wallet_disputes — case references, reason, evidence pointers, deadlines and status.
- wallet_admin_audit — append-only privileged actions.

Ledger rules:
- Double-entry per currency; debits equal credits for each journal transaction.
- Amounts in integer minor units; no floating-point arithmetic.
- Unique constraints on partner event IDs, partner transaction references and idempotency keys.
- No UPDATE/DELETE for posted journal entries; corrections use compensating entries.
- Lock/serialize balance-affecting postings to prevent concurrent overspend.
- Reconcile internal available balance to partner-confirmed balance and holds.
- Do not infer available balance from pending transactions.

## 8. Security controls

- Supabase RLS: customer can read only own wallet profile, account, transactions, statements and disputes.
- No direct client INSERT/UPDATE/DELETE on ledger, balances, payment intents, provider events or KYC decisions.
- Service-role secrets only in Edge Functions / secure server runtime; rotate and scope secrets.
- Webhook HMAC/public-key verification per provider, timestamp tolerance, replay defence and idempotency.
- Strict allowlist for partner API hosts; TLS verification; outbound request timeouts and retry policy.
- Step-up authentication for sensitive actions; re-authentication for account changes and withdrawals.
- Device/session risk, velocity limits, beneficiary cooling-off and transaction confirmation where approved.
- Role separation: support sees limited metadata; finance reconciles; compliance manages risk cases; exceptional actions require dual approval.
- Maker-checker for manual adjustments; no manual balance editing.
- Audit every privileged action and export.
- Rate limits, bot protection, anomaly alerts, secrets scanning, dependency scanning and penetration testing.
- Encryption at rest and in transit; minimise PII; retention/deletion schedule and access logging.
- Incident response, breach notification, backups, disaster recovery and tested restore.

## 9. Admin and operations

Dedicated wallet operations console:
- Partner health and API status.
- Onboarding/KYC exception queue (partner remains decision owner unless contract says otherwise).
- Pending/failed transaction queue.
- Reconciliation dashboard and unmatched items.
- Refund/reversal/dispute workflow.
- Fraud/AML alert referral queue with restricted access.
- Limits and product configuration with approval workflow.
- Customer complaint tracking.
- Audit log, maker-checker and downloadable operational reports.

Admin must not have an unrestricted edit-balance control.

## 10. Delivery gates — real money stays disabled until all pass

### Gate 0 — Legal/product definition
- Nigerian payments counsel confirms legal role and regulatory perimeter.
- Partner confirms in writing the licence and scope covers the product.
- Customer funds, account ownership, disclosures and complaint responsibility are documented.
- Required CBN/other regulatory approvals or notifications are obtained by the responsible party.

### Gate 1 — Partner contracting
- Executed agreement, service schedule, data processing agreement, SLA, incident and dispute responsibilities.
- Provider sandbox access and API documentation.
- Approved customer terms, privacy notice, fees and limits.

### Gate 2 — Build and security
- Partner adapter and sandbox integration.
- Ledger, idempotency, webhooks, reconciliation and exception handling.
- RLS, access-control tests, threat model and independent security test.
- No production secrets or live transaction calls in preview/test builds.

### Gate 3 — Certification and controlled pilot
- Partner UAT sign-off and production certification.
- End-to-end tests for success, failure, timeout, duplicate webhook, reversal, refund, disputes and reconciliation.
- Compliance and customer support training.
- Pilot cohort and limits approved by partner/compliance.

### Gate 4 — Launch approval
- Written go-live approval from partner and ORYNQIA accountable owners.
- Monitoring, incident response, rollback and customer communications ready.
- Feature flags enabled only for approved users and rails.

Until all gates pass, UI should clearly state Not yet available; funding, withdrawals, transfers and merchant settlement endpoints must remain disabled server-side, not merely hidden in the frontend.

## 11. Indicative delivery estimate

Excluding partner procurement, legal review, regulatory approvals, partner API wait times and certification:
1. Product/legal discovery and partner RFP pack: 12–20 engineering hours.
2. Partner adapter and sandbox integration: 30–50 hours.
3. Ledger, idempotency, webhook and reconciliation: 35–55 hours.
4. KYC state, limits, risk and dispute workflows: 25–40 hours.
5. Wallet UI and admin operations: 20–35 hours.
6. Security testing, UAT and release controls: 25–40 hours.

Indicative engineering total: 147–240 hours after provider technical and legal scope is known. External partner onboarding and approval timelines are separate and cannot be responsibly estimated before the chosen partner confirms them.

## 12. Immediate next actions

1. Keep live-money endpoints disabled.
2. Prepare an RFP / partner due-diligence pack and shortlist providers from the current CBN register by licence category and capability.
3. Obtain written legal opinion on ORYNQIA's proposed role and customer-funds model.
4. Request sandbox/API packs from shortlisted MMOs.
5. Map provider APIs to the adapter contract before building provider-specific money movement.
6. Design and review the double-entry ledger schema in a non-production branch; do not migrate it into production until partner and legal design are approved.