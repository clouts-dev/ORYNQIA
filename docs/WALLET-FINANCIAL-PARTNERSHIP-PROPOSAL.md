# ORYNQIA Wallet — Financial Partnership Proposal

**Document status:** Discussion draft — not an offer, licence application, or representation of regulatory approval  
**Prepared for:** Prospective CBN-licensed Nigerian financial institutions and payment partners  
**Prepared by:** ORYNQIA  
**Date:** 29 December 2026

## 1. Executive summary

ORYNQIA is developing a connected digital-services ecosystem with a central identity portal at https://one.orynqia.name.ng. ORYNQIA Wallet is intended to provide users with a clear interface for viewing payment activity and, subject to the appropriate partner and regulatory structure, accessing approved wallet and payment services.

ORYNQIA seeks discussions with an appropriately licensed Nigerian financial institution or payment provider for a partner-led model. The proposed partner would perform the regulated activities within its licence and contractual authority. ORYNQIA would provide the digital interface, integration, customer experience, technology operations and agreed support functions.

No real-money wallet funding, custody, transfers or withdrawals will be activated until the partner's legal and compliance teams, ORYNQIA's Nigerian counsel and any required regulators have confirmed the model in writing.

## 2. Partnership objectives

We would like to explore:
- Partner-issued customer wallets or accounts, where permitted under the partner's licence.
- Dedicated virtual accounts (DVAs) or equivalent unique account numbers for eligible users to receive bank transfers.
- Inbound transfer notifications and transaction status APIs.
- Approved wallet balance, statement, transfer, merchant-payment and withdrawal capabilities, where the partner can lawfully provide them.
- KYC/KYB, identity verification, AML/CFT, sanctions and transaction monitoring responsibilities.
- Settlement, safeguarding, reconciliation, customer complaints and dispute handling.
- A sandbox and technical onboarding programme followed by a controlled, partner-approved pilot.

## 3. Proposed division of responsibilities

### ORYNQIA (proposed technology and distribution role)
- Operate the ORYNQIA Wallet interface and central account integration.
- Collect user instructions and explicit consents using partner-approved wording.
- Send permitted requests to the partner through secure server-side integrations.
- Display partner-confirmed account and transaction information.
- Maintain an operational transaction mirror for support and reconciliation; it will not replace the partner's official books or customer-funds records.
- Provide agreed first-line product support and route regulated complaints and financial disputes to the partner under an agreed process.
- Apply agreed access controls, audit logging, incident response and data-protection safeguards.

### Licensed partner (subject to contract and legal confirmation)
- Be the regulated provider and, where applicable, issuer of the customer account/e-money.
- Hold, safeguard or control customer funds as required by its licence and applicable law.
- Own regulated KYC/AML decisions, transaction monitoring, settlement and regulatory reporting within its remit.
- Provide account issuance, payment rails, transaction processing, official statements and authoritative transaction status.
- Define approved product limits, fees, customer terms, disclosures, reversals, refunds and dispute procedures.
- Approve ORYNQIA's role, branding, marketing, customer journey and technical integration.

The final allocation must be documented in the contract and approved by both parties' compliance/legal teams. ORYNQIA will not represent itself as a bank, MMO or custodian unless legally authorised.

## 4. Dedicated account / Paystack DVA exploration

ORYNQIA would like to assess Paystack Dedicated Virtual Accounts as an inbound collection option, or an equivalent product offered directly by the licensed partner.

The intended user journey is:
1. A signed-in user requests an account and gives explicit consent to the required personal-data processing.
2. The server checks eligibility and the partner's KYC/validation status.
3. The server requests account assignment through the approved provider API.
4. The assigned bank name, account number and account name are stored against the correct ORYNQIA user and displayed in that user's authenticated Wallet.
5. The provider sends a signed payment webhook for an inbound transfer.
6. ORYNQIA verifies the webhook signature, event identity and transaction status server-side, then reconciles the payment with the provider's authoritative record.
7. The partner confirms how the proceeds are held/settled and whether they may be credited to a partner-issued wallet balance.

Important: a DVA is a payment collection account, not by itself proof that ORYNQIA may issue stored-value wallets or hold customer funds. Provider eligibility, business-category approval, customer validation, consent, account limits, fees, settlement destination and the legal role of each party must be confirmed before production use.

## 5. Proposed phased delivery

**Phase 0 — legal and product validation**
- Confirm ORYNQIA's legal entity, business activity classification and proposed role.
- Confirm partner licence category, entity, current status and permitted scope.
- Obtain written legal/compliance confirmation of the customer-funds and DVA model.
- Agree customer terms, disclosures, complaints and data-protection responsibilities.

**Phase 1 — partner onboarding**
- Execute commercial, service, data-processing and security agreements.
- Obtain API documentation, sandbox credentials, webhook specifications and certification requirements.
- Agree pricing, settlement, limits, SLAs, support escalation and incident procedures.

**Phase 2 — sandbox implementation**
- Build server-side partner adapter, account assignment, payment webhook verification, idempotency and status inquiry.
- Implement a double-entry operational ledger and immutable audit trail.
- Build reconciliation, exception handling and customer/admin screens.
- Keep live-money endpoints disabled.

**Phase 3 — testing and controlled pilot**
- Test successful, failed, pending, duplicate, delayed, reversed and refunded transactions.
- Test KYC failure, account assignment failure, webhook replay and reconciliation mismatch.
- Obtain partner UAT/certification and security sign-off.
- Run only a partner-approved pilot with approved users, rails and limits.

**Phase 4 — production activation**
- Activate only after all legal, partner, security and operational gates are met in writing.
- Use server-side feature flags and real-time monitoring.
- Maintain incident response, reconciliation and rollback procedures.

## 6. Information requested from prospective partners

Please provide:
- Legal entity name, CBN licence category, licence evidence and current status.
- Exact permitted activities and whether the proposed model is within scope.
- Whether you can issue/host customer wallets or accounts and hold/safeguard customer funds.
- Whether you support individual dedicated virtual accounts for end users.
- Supported banks, currencies, account naming, account limits and account lifecycle.
- KYC/BVN/NIN requirements, validation process, consent language and responsibility split.
- Supported inbound/outbound rails, virtual accounts, transfers, withdrawals and merchant payments.
- API documentation, sandbox access, webhook signing, idempotency, status query, reversals and refunds.
- Settlement model, safeguarding arrangements, reconciliation files/APIs and settlement timing.
- Fees, minimums, reserves, chargebacks, dispute liability and other commercial terms.
- Security certifications, encryption, incident notification, audit rights and business continuity.
- Data residency, retention, subprocessors, DPA terms and breach-notification obligations.
- Customer complaint ownership, escalation contacts and service-level commitments.
- Onboarding timeline, technical certification and pilot requirements.

## 7. Governance and risk controls

The proposed design includes:
- Server-side storage of all provider secrets; no secret keys in browser code.
- Authenticated and signed webhook processing with replay protection and idempotency.
- Double-entry journal in integer minor currency units; posted entries are immutable.
- Pending transactions excluded from available balances until authoritative confirmation and partner rules permit credit.
- Reconciliation against partner statements and settlement records.
- Customer-level access controls, admin role separation, maker-checker approval and immutable admin audit.
- Transaction limits, velocity controls, risk review, sanctions/AML escalation and account freeze processes as agreed with the partner.
- Encryption, data minimisation, retention controls, monitoring, backup and incident response.

## 8. Regulatory and launch conditions

This proposal is exploratory. It does not assume that Paystack, any bank or any MMO has approved ORYNQIA or agreed to provide services.

No production wallet, stored-value, custody, transfer or withdrawal feature will be activated until:
- The partner's licence and permitted activities are verified.
- The proposed role of ORYNQIA is classified and approved by counsel and the partner.
- Customer-funds ownership, safeguarding, settlement and insolvency treatment are documented.
- Required regulatory approvals or notifications are completed.
- Contracts, customer terms, privacy notices, AML/KYC controls and complaint processes are approved.
- Sandbox/UAT, security assessment and operational readiness are signed off.

## 9. Proposed next step

We invite your partnerships, product, compliance and engineering teams to a discovery meeting. Following mutual interest, we can exchange a detailed technical questionnaire, confirm the operating model and agree a sandbox evaluation plan.

**Contact:** [To be completed after CAC registration and appointment of authorised representative]  
**Email:** [official ORYNQIA business email]  
**Website:** https://orynqia.name.ng  
**Wallet:** https://wallet.orynqia.name.ng  
