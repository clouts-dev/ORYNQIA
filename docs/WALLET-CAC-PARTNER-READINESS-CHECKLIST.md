# ORYNQIA Wallet — CAC and Partner Readiness Checklist

**Status:** Internal working checklist — CAC registration pending  
**Last updated:** 29 December 2026

## A. Company identity and CAC
- [ ] Confirm the intended legal entity name and spelling.
- [ ] Complete CAC registration and obtain certificate and registration number.
- [ ] Confirm registered business address and official business email/phone.
- [ ] Confirm directors, persons with significant control/beneficial owners and authorised signatory details.
- [ ] Review business activity/object clauses with Nigerian counsel for compatibility with the proposed technology and financial-services partnership role.
- [ ] Prepare required corporate documents for secure provider submission.
- [ ] Do not publish or invent a CAC number before issuance.

## B. Legal and regulatory review
- [ ] Obtain Nigerian legal advice on ORYNQIA's proposed role: technology provider, programme manager, distributor, agent or another category.
- [ ] Verify each prospective partner's contracting entity, current CBN licence, permitted activities and register status.
- [ ] Confirm which entity legally issues accounts/e-money and holds/safeguards customer funds.
- [ ] Confirm whether any ORYNQIA licence, approval, notification, agent registration or outsourcing approval is required.
- [ ] Confirm customer terms, disclosures, complaints, privacy and AML/KYC responsibility split.
- [ ] Confirm the DVA collection model and whether funds may be credited to a partner-issued wallet.

## C. Product and operating model
- [ ] Document user journey from ORYNQIA ONE sign-in to Wallet.
- [ ] Draw funds-flow diagram showing payer, DVA, provider, settlement/safeguarding account and customer wallet.
- [ ] Define account ownership, account naming, failed assignment, account closure and reassignment rules.
- [ ] Define inbound payment pending/success/failure/reversal/refund states.
- [ ] Define who handles mistaken transfers, fraud reports, disputes and complaints.
- [ ] Define approved product scope and expressly excluded features.

## D. Paystack DVA due diligence
- [ ] Confirm current merchant eligibility and required business category.
- [ ] Obtain written confirmation whether ORYNQIA's proposed use case is accepted.
- [ ] Confirm customer validation, BVN/NIN and express-consent requirements.
- [ ] Confirm per-business account limits and how an increase is requested.
- [ ] Confirm fees, settlement destination, settlement timing and reconciliation reports.
- [ ] Confirm webhook signature verification, event retry, idempotency and status-query behaviour.
- [ ] Confirm whether Paystack supports the proposed partner-led wallet flow or only inbound collection.
- [ ] Do not infer wallet custody or stored-value permission from DVA availability.

## E. Technical and security readiness
- [ ] Keep provider secret keys server-side.
- [ ] Implement signed webhook verification, replay protection and idempotency.
- [ ] Use immutable double-entry journal entries and integer minor currency units.
- [ ] Reconcile provider records and settlement statements.
- [ ] Prevent client-side balance updates and direct writes to ledger/payment records.
- [ ] Enforce customer ownership, admin least privilege, MFA and maker-checker controls.
- [ ] Test timeouts, duplicate events, reversals, refunds, outages and reconciliation mismatches.
- [ ] Complete independent security assessment and incident-response plan before pilot.

## F. Partner outreach package
- [ ] Partnership proposal reviewed by ORYNQIA's authorised representative.
- [ ] Technical/compliance RFP reviewed.
- [ ] Corporate profile and CAC documents attached after issuance.
- [ ] Product and funds-flow diagrams attached.
- [ ] Draft customer terms/privacy notice and support process prepared.
- [ ] Commercial assumptions and forecast labelled clearly as estimates.
- [ ] Send only through verified official provider channels.
- [ ] Record provider response, licence evidence, conditions, fees and follow-up owner.

## G. Launch gates
- [ ] CAC registration completed.
- [ ] Legal opinion and role classification documented.
- [ ] Partner licence and permitted scope independently verified.
- [ ] Partner contract, SLA and DPA signed.
- [ ] Required regulatory approvals/notifications completed.
- [ ] Sandbox UAT and partner certification passed.
- [ ] Security, reconciliation, support and operational readiness approved.
- [ ] Written production go-live authorisation received.
- [ ] Server-side production feature flags enabled only for approved users and rails.

**Current decision:** CAC registration pending. Keep all real-money funding, stored-value, transfer and withdrawal functions disabled until every applicable gate is passed.
