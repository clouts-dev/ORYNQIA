# ORYNQIA Wallet — Technical and Compliance Request for Proposal (RFP)

**Status:** Vendor-neutral discovery RFP — not a commitment to purchase or launch  
**Date:** 29 December 2026  
**Response requested from:** Licensed Nigerian financial institutions, MMOs, banks and payment providers

## 1. Purpose

ORYNQIA requests information from providers that may support a compliant, partner-led wallet and inbound bank-transfer collection product in Nigeria. Respondents must distinguish capabilities they provide under their own licence from capabilities delivered by another regulated institution.

Please answer each item with **Yes / No / Conditional / Not offered**, add explanation, identify dependencies and attach supporting evidence where possible.

## 2. Provider identity and licensing

1. Full legal entity name, CAC registration number and registered address?
2. What CBN licence(s) does the contracting entity hold? Provide licence category, evidence and current status.
3. Which exact regulated activities are permitted under that licence?
4. Is the entity listed on the CBN Payment Service Providers register? Provide the relevant register entry.
5. If another institution holds the relevant licence, identify that institution and explain the contractual structure.
6. Can your compliance/legal team confirm in writing that the proposed ORYNQIA model is within scope?
7. What approvals, notifications, agent/distributor registrations or outsourcing reviews are required?

## 3. Wallet, accounts and customer funds

1. Can you issue customer wallets or accounts to ORYNQIA end users?
2. Which entity is the legal issuer and account provider?
3. Which entity holds or safeguards customer funds, and under what account structure?
4. Are customer funds segregated or pooled? Explain safeguarding, reconciliation and insolvency treatment.
5. Who owns the customer relationship, official account ledger and statements?
6. Can ORYNQIA act as a technology provider, programme manager, distributor, agent or merchant? Which roles are allowed and what approvals apply?
7. What activities are prohibited for ORYNQIA under the proposed structure?
8. Can you support inbound transfers, outbound transfers, cash-out, merchant payments, refunds and reversals? Specify each separately.
9. Which activities are unavailable until further approval?

## 4. Dedicated virtual accounts / inbound bank transfers

1. Do you offer dedicated virtual accounts or unique NUBANs assigned to individual end users?
2. Are the accounts reusable and persistent?
3. Which banks/providers are supported, and can the provider list change?
4. Is each account named with the customer's legal name, a product prefix or another format?
5. Are accounts assigned to the provider's merchant collection account, a partner wallet or another settlement destination?
6. Can collections be credited to a partner-issued customer wallet balance? Explain the legal and operational flow.
7. What are account creation limits, per-business caps, eligibility criteria and increase procedures?
8. What KYC, BVN, NIN, bank-account verification and explicit-consent requirements apply?
9. What happens when customer verification fails, a DVA assignment fails, an account is suspended or a user closes their ORYNQIA account?
10. Can one account be reassigned? If not, how are closed accounts handled?
11. What are the collection fees, settlement fees, minimums, reserves and settlement timelines?
12. Can you provide test accounts and a sandbox simulation for successful and failed transfers?

## 5. KYC, AML/CFT and risk

1. Which party performs identity verification and makes the final onboarding decision?
2. Which identity sources are supported (BVN, NIN, bank-account name match or other approved sources)?
3. Who performs sanctions, PEP and adverse-media screening?
4. Who monitors transactions and files required regulatory reports?
5. What customer risk tiers, limits and enhanced due-diligence triggers apply?
6. Who can freeze, restrict or close an account, and how are customers notified?
7. What fraud signals, velocity controls and device/session checks are available?
8. What records must ORYNQIA retain, for how long and in what format?
9. What training, audit and compliance oversight is expected of ORYNQIA?

## 6. APIs and developer experience

Please provide sandbox API documentation and answer:
1. Customer creation/update and identity-validation endpoints?
2. Dedicated account create/assign, retrieve, list, update and deactivate endpoints?
3. Payment initiation and transaction-status inquiry endpoints?
4. Account balance and statement endpoints, where available?
5. Transfer, withdrawal, refund and reversal endpoints, where approved?
6. Webhook event catalogue and signature-verification specification?
7. Idempotency support and duplicate request behaviour?
8. Event retry policy, delivery guarantees, ordering and replay controls?
9. Rate limits, pagination, API versioning and deprecation policy?
10. IP allowlisting, mTLS, OAuth/API key model and key rotation?
11. Sandbox/live environment differences and test fixtures?
12. SDKs, sample applications, technical support and certification process?

## 7. Webhooks and transaction lifecycle

Please describe event payloads and lifecycle for:
- Account assignment requested, successful and failed.
- Customer identification successful and failed.
- Inbound transfer pending, successful and failed.
- Transfer reversed, refunded or disputed.
- Settlement completed or delayed.
- Account restricted, frozen or closed.

Please confirm how ORYNQIA can verify an event, query the authoritative transaction record and safely recover from timeouts or duplicate notifications.

## 8. Reconciliation and settlement

1. What is the authoritative source of transaction truth?
2. Are daily statements, settlement reports or APIs available?
3. What unique identifiers are supplied for customer, account, payment and settlement?
4. How are fees, net settlement, reversals and adjustments represented?
5. What is the settlement timetable, cut-off and holiday treatment?
6. What mismatch-resolution process and SLA apply?
7. Can reports be downloaded in CSV or machine-readable format?
8. Who bears losses arising from fraud, erroneous transfers, API errors or delayed reversals?

## 9. Security, privacy and resilience

1. Security certifications and latest independent penetration-test summary?
2. Encryption in transit and at rest; key management and rotation?
3. Access-control model, MFA and privileged-access review?
4. Secure development, vulnerability disclosure and dependency management?
5. Incident notification timeframe and escalation contacts?
6. RTO/RPO, backup, disaster recovery and business-continuity testing?
7. Data location, subprocessors, cross-border transfers and retention/deletion?
8. DPA terms, audit rights and breach-management responsibilities?
9. Availability SLA, planned maintenance and service-credit terms?

## 10. Customer support, complaints and disputes

1. Which party receives and resolves customer complaints?
2. What is the process for mistaken transfers, missing credits, unauthorised activity and account restrictions?
3. What are response and resolution SLAs?
4. How are refunds, reversals, chargebacks and disputes initiated and tracked?
5. What customer disclosures, receipts and transaction references must be shown?
6. What escalation channel is available to ORYNQIA support staff?

## 11. Commercial proposal

Please provide a transparent price schedule for:
- Customer onboarding and identity checks.
- DVA creation and maintenance.
- Inbound transfer collection.
- Wallet/account issuance and maintenance.
- Transfers, withdrawals, merchant payments and refunds.
- Settlement, reconciliation and reporting.
- Minimum monthly fees, reserves, taxes and other charges.
- Sandbox, certification, implementation and support.
- Volume tiers and pricing review terms.

Identify any exclusivity, minimum-volume, reserve, collateral or termination requirements.

## 12. Implementation and service levels

1. Typical onboarding and contracting timeline?
2. Typical sandbox integration and certification timeline?
3. Named technical and compliance contacts during implementation?
4. Required UAT scenarios and acceptance criteria?
5. Pilot restrictions, transaction caps and permitted customer cohort?
6. Production go-live approval process?
7. Change-management and incident communication process?
8. Exit, data export and account migration assistance?

## 13. Required attachments

Please attach:
- Corporate profile and contracting entity details.
- Current licence evidence and CBN register reference.
- Product/API documentation.
- Security and privacy documentation.
- Sample webhook payloads and reconciliation reports.
- Draft SLA, DPA and customer terms (or relevant extracts).
- Full fee schedule.
- Implementation plan and support escalation matrix.

## 14. ORYNQIA's proposed integration principles

- ORYNQIA ONE is the central identity portal: https://one.orynqia.name.ng.
- Wallet UI: https://wallet.orynqia.name.ng.
- Provider secrets remain server-side and never enter browser code.
- Provider webhooks must be authenticated, replay-protected and processed idempotently.
- A double-entry operational ledger and reconciliation process will be used.
- Provider-confirmed status is authoritative; browser redirects are not proof of payment.
- No client-side balance editing or direct client writes to ledger records.
- Live-money functionality remains disabled until written legal, partner, security and operational approval.

## 15. Respondent declaration

By responding, the provider confirms that its answers are accurate to the best of its knowledge and identifies any capability delivered by a third party. This RFP is for information and evaluation only; it does not create a binding offer, partnership, agency, exclusivity or obligation to proceed.

**Provider:** [Legal entity name]  
**Authorised representative:** [Name and title]  
**Date:** [Date]  
**Signature:** [If applicable]
