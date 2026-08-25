# PayTerms — Future Integrations & Platform Expansion Roadmap

**Track 3: AI Revenue Recovery** | **Author:** Prithivee | **Doc Version:** 1.0.0

---

## Executive Summary

This document outlines the strategic integration roadmap and future engineering milestones for scaling **PayTerms** from a single-merchant prototype into a multi-tenant, enterprise-grade AI revenue recovery platform across the entire Razorpay merchant ecosystem.

```mermaid
graph TD
    subgraph Core Platform [Current V1 Foundation]
        V1[Scikit-Learn ML Engine + Next.js Neo-Brutalist Dashboard]
    end

    subgraph Phase 1 [Multi-Tenancy & Auth]
        OAuth[Razorpay OAuth2 SSO]
        PG[PostgreSQL RLS Multi-Tenant DB]
    end

    subgraph Phase 2 [Razorpay Deep Sync]
        Webhooks[Razorpay Live Webhooks Engine]
        CapitalAPI[RazorpayX Capital Disbursal API]
        Payroll[Razorpay Payroll Integration]
    end

    subgraph Phase 3 [Automated Dunning]
        WA_API[WhatsApp Business API Direct Delivery]
        IVR[Automated Voice Call Reminders]
        AINegotiator[AI Discount Settlement Agent]
    end

    subgraph Phase 4 [ERP & Accounting Connectors]
        Tally[Tally Prime Connector]
        Zoho[Zoho Books Sync]
        Busy[Busy Accounting Sync]
    end

    subgraph Phase 5 [Credit Marketplace v2]
        BuyerCredit[Buyer Creditworthiness Index]
        SCF[Supply Chain Finance Marketplace]
    end

    V1 --> Phase 1
    Phase 1 --> Phase 2
    Phase 2 --> Phase 3
    Phase 3 --> Phase 4
    Phase 4 --> Phase 5
```

---

## Phase 1: Multi-Tenancy & Enterprise Authentication

### 1.1 "Connect with Razorpay" OAuth2 SSO
* **Objective:** Enable any SME seller on Razorpay to onboard in 1-click.
* **Mechanism:**
  * Implement OAuth2 Authorization Code flow.
  * Exchange authorization codes for merchant access tokens and `merchant_id`.
  * Store merchant credentials securely in a secret manager (AWS Secrets Manager / Vault).

### 1.2 Multi-Tenant Relational Database (PostgreSQL / Supabase RLS)
* **Objective:** Replace in-memory JSON storage with a production relational database.
* **Schema Design:**
  * `merchants` table (id, name, gst_number, industry_category, turnover)
  * `buyers` table (id, merchant_id, name, reliability_tier, avg_days_late)
  * `invoices` table (id, merchant_id, buyer_id, amount, due_date, status, risk_score)
  * `outreach_logs` table (id, invoice_id, channel, template_type, sent_timestamp)
* **Row-Level Security (RLS):** Enforce strict `merchant_id` policies so no merchant can query another's ledger data.

---

## Phase 2: Live Razorpay Ecosystem Deep Integrations

### 2.1 Webhook Processing Engine
* **Objective:** Real-time event-driven invoice ingestion and scoring.
* **Events Subscribed:**
  * `invoice.issued`: Auto-ingest new invoice & compute hazard risk score instantly.
  * `payment.captured` / `invoice.paid`: Auto-mark invoice resolved and trigger real-time ML model retraining.
  * `settlement.processed`: Update merchant cash availability and Receivables Health Index.

### 2.2 RazorpayX Capital Direct Disbursal API
* **Objective:** Seamless working capital credit line activation.
* **Flow:**
  1. Merchant Receivables Health Index is polled by RazorpayX Capital engine (`/api/v1/capital/health`).
  2. If score $\ge 65/100$, pre-approved credit limits are displayed on the dashboard.
  3. Merchant clicks **"Claim Credit Line"**, triggering instant API loan disbursal directly into their RazorpayX Current Account.

### 2.3 Razorpay Payroll & Vendor Payout Automation
* **Objective:** Connect collections directly to vendor payout schedules.
* **Flow:** Once high-risk receivables are recovered via PayTerms, automatically release queued vendor payouts or payroll disbursements in RazorpayX.

---

## Phase 3: Automated Multi-Channel Dunning & Outreach

### 3.1 Direct WhatsApp Business API Integration
* **Provider:** Gupshup / Interakt / Twilio WhatsApp API.
* **Capabilities:**
  * Send pre-approved HSM WhatsApp templates directly without manual copy-pasting.
  * Embed dynamic Razorpay payment links (`https://rzp.io/i/...`).
  * Listen to WhatsApp read receipts and buyer replies.

### 3.2 Automated Voice Call Reminders (IVR)
* **Provider:** Exotel / Ozonetel.
* **Use Case:** For invoices overdue $> 15$ days with risk scores $> 70\%$, place an automated polite IVR call in local languages (Hindi, Gujarati, Tamil, Marathi) reminding buyers of pending settlements.

### 3.3 AI Settlement Negotiation Bot
* **Capability:** Allow buyers receiving a nudge to click "Request Payment Terms Adjustment" to interact with an AI agent capable of offering pre-approved 2-week term extensions or 2% early-settlement discounts.

---

## Phase 4: ERP & Accounting Software Connectors

### 4.1 Tally Prime Connector Plugin
* **Use Case:** Most Indian SMEs track accounts in Tally Prime desktop software.
* **Integration:** Build a Tally XML/ODBC sync sidecar that pushes Tally sales vouchers into PayTerms automatically.

### 4.2 Zoho Books & Busy Accounting API Sync
* **Use Case:** Cloud-first B2B merchants using Zoho Books or Busy Accounting.
* **Integration:** Bi-directional REST API sync for invoice creation, credit notes, and payment receipts.

---

## Phase 5: Advanced Machine Learning & Federated Learning

### 5.1 Gradient Boosted Survival Analysis (XGBoost / Cox Models)
* **Objective:** Model time-to-payment survival curves $S(t) = P(T > t)$.
* **Features:** Incorporate seasonal demand spikes (Diwali / Wedding season), day-of-month salary cycles, and macroeconomic indicators.

### 5.2 Federated Industry Priors (Cold-Start Solution)
* **Objective:** Accurately score newly onboarded merchants with zero historical data.
* **Mechanism:** Aggregate anonymized buyer payment behavior across the entire Razorpay network into industry priors (Textiles, Consumer Electronics, FMCG). New merchants instantly benefit from network-wide buyer reliability histories!

---

## Phase 6: Buyer Risk Scoring & Credit Marketplace (v2 Vision)

### 6.1 Buyer Creditworthiness Index
* **Vision:** Extend scoring from scoring *invoices* to scoring *buyers*.
* **Use Case:** Allow SME sellers to query a buyer's network-wide Razorpay payment score before extending 60-day informal credit terms.

### 6.2 B2B Supply Chain Finance Marketplace
* **Vision:** Connect institutional lenders to high-rated open invoices.
* **Use Case:** Allow lenders to purchase or factor high-volume SME receivables at competitive discount rates directly inside PayTerms.

---

## Implementation Roadmap Schedule

| Phase | Milestone Description | Target Timeline | Target Metric |
|---|---|---|---|
| **Phase 1** | OAuth2 SSO & PostgreSQL RLS Multi-Tenancy | Month 1 | Multi-merchant auth enabled |
| **Phase 2** | Live Razorpay Webhooks & Capital Disbursal API | Month 2 | Real-time event sync active |
| **Phase 3** | WhatsApp Business API & Automated Dunning | Month 3 | +35% recovery response rate |
| **Phase 4** | Tally Prime & Zoho Books Sync Connectors | Month 4-5 | Complete ERP ledger sync |
| **Phase 5** | Network Buyer Credit Index & Supply Chain Marketplace | Month 6+ | Network-wide credit scoring |
