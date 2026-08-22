# PRD: PayTerms — AI-Powered Delayed Payment Recovery for SME Sellers

**Track:** 3 — AI Revenue Recovery
**Author:** Prithivee | **Doc status:** Draft v1.0 | **Date:** August 2026

---

## 1. Summary

Indian SME sellers routinely extend informal credit (30/60/90-day terms) to their B2B buyers with no systematic way to track, predict, or prioritize collections. This is not a fraud problem or a payment-failure problem — it's a **working-capital leakage problem** hiding in plain sight inside every SME's receivables ledger. PayTerms is an AI layer on top of Razorpay's existing settlement and invoicing data that predicts which invoices are at risk of late payment or default, and tells the merchant exactly who to chase, when, and how — before the cash gap becomes a crisis.

This was independently identified as the **highest-itch-score opportunity** in Razorpay's own "Fix My Itch" merchant-problem database, which grounds this PRD in a real, company-validated demand signal rather than a hypothetical.

---

## 2. Problem Statement

**For the merchant:** A small manufacturing/trading business (e.g., a hosiery unit doing wholesale B2B) sells on credit to retailers/distributors because that's the market norm. The owner has no formal AR (accounts receivable) system — payment status lives in WhatsApp messages, a notebook, or an Excel sheet someone updates inconsistently. By the time a late payment is noticed, it's often too late to act cheaply: the buyer relationship has cooled, the debt has aged past easy recovery, or the merchant has already taken on costly short-term borrowing to cover the gap.

**For Razorpay:** Every rupee stuck in an SME's receivables is a rupee not flowing through Razorpay's payment rails, not eligible for RazorpayX Capital underwriting, and a merchant one bad quarter away from churning to a cheaper/simpler competitor. Working-capital stress is one of the top reasons small merchants disengage from a payments platform — they start looking for a lender, not a payments provider, at the exact moment they're most price-sensitive and least loyal.

**Why now:** Razorpay already sits on the richest available signal for this problem — actual settlement timing, buyer payment history, invoice metadata — that no traditional AR-automation tool (built for enterprise ERPs) has access to for this segment.

---

## 3. Goals

| Goal | Metric |
|---|---|
| Reduce merchant DSO (Days Sales Outstanding) | -15% average DSO within 90 days of adoption |
| Increase recovered receivables | ₹ recovered via prioritized follow-up vs. control group |
| Drive Capital cross-sell | % of flagged-at-risk merchants who convert to RazorpayX Capital short-term credit |
| Merchant retention | Reduced churn rate among merchants using PayTerms vs. non-users |

### Non-Goals (v1)
- Not a full accounting/ERP replacement — we don't do GST filing, tax computation, or general ledger management (that's Track 4 territory).
- Not a debt-collection agency or legal-notice service — we prioritize and inform, we don't chase on the merchant's behalf in v1.
- Not underwriting buyers for credit — we score *invoices/relationships*, not issuing new credit lines (that's a natural v2 extension into Capital).

---

## 4. Target User & Personas

**Primary persona: "Anil, the Wholesale Manufacturer"**
- Runs a ₹2-8 Cr/year B2B manufacturing or trading unit (textiles, hosiery, FMCG distribution, etc.)
- Sells to 20-150 recurring retail/distributor buyers on informal 30-60-90 day terms
- Currently tracks receivables via a mix of Excel, WhatsApp, and memory
- Not going to adopt a complex enterprise AR tool — needs something that works with data Razorpay already has, minimal manual entry
- Pain is acute during seasonal demand spikes (festive/wedding season) when working capital is stretched thinnest

**Secondary persona: Razorpay's Risk/Capital underwriting team**
- Wants better signal on which merchants are cash-flow-healthy vs. stressed, to inform Capital product decisions and reduce underwriting risk

---

## 5. User Stories

1. *As Anil,* I want to see which of my outstanding invoices are at high risk of late payment, so I know who to follow up with first instead of chasing everyone equally.
2. *As Anil,* I want to understand *why* an invoice is flagged risky (this buyer has paid late 3 of the last 5 times), so I trust the recommendation instead of ignoring it.
3. *As Anil,* I want a simple prioritized action list ("Call these 3 buyers this week, ₹4.2L at stake"), not a dashboard I have to interpret myself.
4. *As a Razorpay risk analyst,* I want merchant-level receivables health scores, so I can identify Capital cross-sell candidates and portfolio risk early.

---

## 6. Product Scope (V1 — Buildathon/MVP)

### 6.1 Core Loop
1. **Ingest** — invoice records (buyer ID, amount, due date, issue date) + historical settlement/payment timestamps per buyer.
2. **Score** — for each open invoice, predict probability of late payment and expected days-late, using buyer payment history and invoice features.
3. **Prioritize** — rank open invoices by `expected_recoverable_value × urgency`, not just raw amount.
4. **Surface** — a merchant-facing view: ranked action list with plain-language reason codes.

### 6.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR1 | System ingests invoice + payment-history data (buyer, amount, due date, actual payment date where available) | P0 |
| FR2 | Model outputs a late-payment risk score (0-100) and expected-days-late estimate per open invoice | P0 |
| FR3 | Each score includes a human-readable reason (top contributing features) | P0 |
| FR4 | Merchant dashboard ranks open invoices by risk-adjusted recoverable value | P0 |
| FR5 | Model recalculates scores as new payment data arrives (not static at invoice creation) | P1 |
| FR6 | Merchant can mark an invoice "resolved/paid" to feed back into model accuracy | P1 |
| FR7 | Aggregate merchant-level "receivables health score" exposed for internal Capital underwriting use | P2 |
| FR8 | Suggested next-best-action per flagged buyer (reminder nudge vs. renegotiate terms vs. escalate) | P2 |

### 6.3 Explicitly Out of Scope for V1
- Automated buyer-facing reminders/dunning messages (recommend, don't send, in v1 — avoids relationship-damage risk of a wrong automated message)
- Multi-currency / cross-border invoices
- Legal/collections workflow integration

---

## 7. Modeling Approach

**Problem framing:** For each open invoice, predict `P(payment is >X days late | buyer history, invoice features)` and a secondary regression for expected days-late — this is a survival-analysis-shaped problem (time-to-payment), not a simple binary classifier, since "how late" matters as much as "will it be late."

**Key features:**
- Buyer-level: historical on-time-payment rate, average days-late, payment volatility, tenure/relationship length, order-frequency trend
- Invoice-level: amount relative to buyer's typical order size, term length (30/60/90), season/month, day-of-week issued
- Merchant-level context: overall portfolio concentration risk (is this buyer a large % of total receivables — correlated risk)

**Approach:** Discrete-time hazard model or gradient-boosted survival model (e.g., XGBoost with a Cox-style objective, or simpler: binary classifier per time-bucket) trained on historical invoice-to-payment pairs. Paired with SHAP-based feature attribution so every risk score ships with a "why" — critical for merchant trust, since a black-box score that tells a small business owner to distrust a 5-year buyer relationship needs to be explainable.

**V1 data reality:** Real Razorpay invoice/settlement data won't be accessible for a buildathon build — so V1 is built and validated on a realistic synthetic dataset (buyer payment-behavior distributions modeled on your own BDM capstone research into SME receivables patterns), with the architecture designed to be a drop-in replacement once real data access is available.

---

## 8. Success Metrics

| Metric | Definition | Target (post-launch, 90 days) |
|---|---|---|
| DSO reduction | Avg. days-sales-outstanding, cohort vs. control | -15% |
| Recovery lift | ₹ recovered on flagged invoices within 30 days of flag vs. baseline | +20% recovery rate on high-risk-flagged invoices |
| Model precision@k | Of top-10 riskiest flagged invoices, % that are genuinely late by 15+ days | >70% |
| Merchant trust/adoption | % of flagged merchants who take a recommended action within 7 days | >40% |
| Capital cross-sell | % of "receivables-stressed" merchants who engage with Capital offer | Track as leading indicator, no hard target v1 |

---

## 9. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Cold-start: new buyers with no payment history | Fall back to invoice-feature-only model + buyer-category priors until history accumulates |
| Merchant distrust of a risk score ("you're calling my loyal buyer risky") | Every score ships with explicit, editable reason codes; frame as "prioritization," never "accusation" |
| Small-sample buyers (most SME portfolios are long-tail with few repeat transactions per buyer) | Pool similar buyers via clustering (category, geography, order-size band) to borrow statistical strength |
| Model becomes a self-fulfilling prophecy (merchant stops trusting a buyer, damages relationship, buyer actually pays late) | Frame UX around gentle, non-accusatory nudges; keep merchant fully in control of any outreach |
| Data sparsity for buildathon demo | Use a synthetic dataset with realistic distributions, clearly labeled as such in the pitch, with a real-data integration plan for post-MVP |

---

## 10. Rollout Plan (post-buildathon, illustrative)

- **Phase 0 (Buildathon):** Working model + dashboard on synthetic data, demoing the core loop end-to-end
- **Phase 1 (Pilot):** 20-30 SME merchants already using Razorpay invoicing/payment links, manual data pull, weekly digest instead of live dashboard
- **Phase 2:** Live-scoring integrated into merchant dashboard, feedback loop (FR6) live
- **Phase 3:** Feed receivables-health score into Capital underwriting (FR7/FR8)

---

## 11. Open Questions

1. Does Razorpay's invoicing product capture buyer identity consistently enough to build reliable buyer-level history, or is buyer matching itself a data-quality problem to solve first?
2. Should the receivables-health score be merchant-facing at all in v1, or purely an internal Capital-underwriting signal until the model is proven?
3. What's the right cadence for re-scoring — real-time on each settlement event, or daily batch (simpler, likely sufficient for this use case)?