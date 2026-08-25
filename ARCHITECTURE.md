# PayTerms — System Architecture & Design Specification

**Track 3: AI Revenue Recovery** | **Author:** Prithivee | **Doc Version:** 1.0.0

---

## 1. Executive System Overview

**PayTerms** is an AI-powered Accounts Receivable (AR) intelligence layer integrated with Razorpay's settlement and invoicing infrastructure. It solves working-capital leakage for SME merchants by predicting invoice default probabilities, explaining risk drivers using SHAP feature attribution, and presenting a risk-adjusted priority recovery queue.

```mermaid
graph TD
    subgraph Client Layer [Frontend - Next.js 14 App Router]
        Dashboard[Merchant AR Dashboard]
        Queue[AI Priority Recovery Queue]
        ShapModal[SHAP Risk Attribution Drawer]
        NudgeModal[WhatsApp Nudge Composer]
        CapitalBanner[RazorpayX Capital Widget]
    end

    subgraph API Gateway [FastAPI Backend Service :8000]
        Router[API Router /api/v1]
        Middleware[CORS & Exception Handlers]
        Schemas[Pydantic Validation Schemas]
    end

    subgraph Core ML Engine [Python ML Subsystem]
        HazardModel[Hazard Survival Model]
        ShapExplainer[SHAP Attribution Engine]
        FeatureExtractor[Quantitative Feature Engineer]
        PriorityRanker[Risk-Adjusted Priority Ranker]
    end

    subgraph Data & Storage [Ledger Subsystem]
        LedgerStore[In-Memory Ledger Store]
        SyntheticGen[Synthetic SME Transaction Engine]
    end

    Dashboard -->|REST / JSON| Router
    Router --> Schemas
    Router --> LedgerStore
    LedgerStore --> FeatureExtractor
    FeatureExtractor --> HazardModel
    HazardModel --> ShapExplainer
    HazardModel --> PriorityRanker
    NudgeModal -->|Triggers| WhatsApp[WhatsApp Web API]
    CapitalBanner -->|Queries| Router
```

---

## 2. Component Boundaries & Responsibilities

### 2.1 Frontend Architecture (`/frontend/`)
* **Framework:** Next.js 14 (App Router) + React 18 + TypeScript.
* **Styling & Theme:** Tailwind CSS with custom HSL tokens matching Razorpay brand aesthetics (`#070D1E`, `#0C2340`, `#3395FF`).
* **Design Patterns:**
  * **Glassmorphism Panels:** Translucent dark containers (`backdrop-blur-xl`) with subtle slate borders.
  * **Tactile Badge Badges:** Color-coded risk pills (Rose for High Risk $\ge 70$, Amber for Medium Risk $40-70$, Emerald for Low Risk $<40$).
  * **Optimistic UI Updates:** Instant UI feedback when marking invoices resolved or rescoring.

### 2.2 Backend API Layer (`/backend/`)
* **Framework:** Python FastAPI served via Uvicorn/Gunicorn.
* **Security & Validation:**
  * Strict CORS origin whitelisting.
  * Pydantic v2 schemas for all request/response validation.
  * Structured JSON error responses (`{ "error": { "code", "message", "details" } }`).

### 2.3 ML & Risk Engine (`/backend/ml/`)
* **Hazard Survival Model (`model.py`):** Calculates payment delay probability $P(\text{Late} > 15\text{d})$ using discrete-time hazard formulation.
* **SHAP Explainability Engine (`explainer.py`):** Decomposes individual invoice risk scores into human-readable attributions.
* **Priority Ranker (`model.py`):** Scores invoices by expected recoverable cash flow rather than static invoice face value.

---

## 3. Mathematical & Algorithmic Formulations

### 3.1 Default Hazard Probability
The hazard logit combines buyer historical punctuality, average delay days, order size ratio, overdue aging, relationship tenure, and portfolio concentration:

$$\text{logit}(y) = -3.2 \cdot \text{OnTimeRate} + 0.09 \cdot \text{AvgDaysLate} + 0.85 \cdot \max(0, \text{AmountRatio} - 1.0) + 0.12 \cdot \text{DaysOverdue} - 0.02 \cdot \min(36, \text{Tenure}) + 4.5 \cdot \text{Concentration}$$

$$P(\text{Late}) = \frac{1}{1 + e^{-\text{logit}(y)}}$$

### 3.2 Risk-Adjusted Priority Score
To prevent merchants from chasing large safe invoices or small hopeless ones, the recovery priority score balances recoverable value, risk probability, and urgency:

$$\text{Priority Score} = \text{Invoice Amount} \times \left(\frac{\text{Risk Score}}{100}\right) \times \left(1 + \frac{\text{Days Overdue}}{15}\right)$$

---

## 4. Key Data Flows

### 4.1 Scoring & Ingestion Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Merchant as Merchant (Anil)
    participant Dashboard as Next.js Dashboard
    participant API as FastAPI Router
    participant Store as Ledger Store
    participant ML as ML Engine

    Merchant->>Dashboard: Open AR Dashboard
    Dashboard->>API: GET /api/v1/invoices?sort=priority
    API->>Store: Query open invoices
    Store->>ML: Extract features per invoice
    ML->>ML: Compute Hazard Prob & SHAP Attributions
    ML-->>Store: Return scores & reason codes
    Store-->>API: Filtered & ranked invoice list
    API-->>Dashboard: 200 OK (Invoice JSON payload)
    Dashboard-->>Merchant: Render AI Priority Queue
```

### 4.2 Invoice Resolution & Feedback Loop

```mermaid
sequenceDiagram
    autonumber
    participant Merchant as Merchant
    participant Dashboard as Next.js Dashboard
    participant API as FastAPI Router
    participant Store as Ledger Store

    Merchant->>Dashboard: Click "Mark Paid" on Invoice #INV-1042
    Dashboard->>API: POST /api/v1/invoices/INV-1042/resolve
    API->>Store: Update invoice status to PAID
    Store->>Store: Recompute portfolio summary & health index
    Store-->>API: Updated invoice object
    API-->>Dashboard: 200 OK
    Dashboard->>Dashboard: Optimistically update KPI metrics & remove from active queue
    Dashboard-->>Merchant: Toast notification: "Invoice resolved!"
```

---

## 5. Razorpay Ecosystem Integration Points

```mermaid
graph LR
    subgraph Razorpay Platform Ecosystem
        RP_Invoice[Razorpay Invoicing]
        RP_Link[Razorpay Payment Links]
        RP_Capital[RazorpayX Capital Underwriting]
    end

    subgraph PayTerms Intelligence Layer
        Ingest[Invoice Metadata & Settlement Ingest]
        RecoveryNudge[WhatsApp Payment Nudge Engine]
        HealthScore[Receivables Health Index]
    end

    RP_Invoice -->|Buyer ID, Amount, Terms| Ingest
    RecoveryNudge -->|Embeds| RP_Link
    HealthScore -->|Exposes /capital/health| RP_Capital
```

1. **Razorpay Invoicing Integration:** Ingests buyer identifiers, transaction frequency, and historical settlement timestamps.
2. **Razorpay Payment Links:** Embeds instant `https://rzp.io/i/...` payment links into pre-composed WhatsApp nudges.
3. **RazorpayX Capital Underwriting:** Exposes `/api/v1/capital/health` to feed merchant receivables health metrics directly into credit line pre-approval models.

---

## 6. Directory Structure & File Mapping

```
PayTerms/
├── ARCHITECTURE.md          # System architecture design specification (This File)
├── DEPLOYMENT.md            # Production deployment & dev setup guide
├── README.md                # Project overview & quickstart
├── prd.md                   # Product Requirements Document
├── .gitignore               # Git exclusion rules
│
├── backend/                 # Python FastAPI ML Subsystem
│   ├── main.py              # FastAPI application entry point
│   ├── requirements.txt     # Backend dependencies
│   ├── .env.example         # Environment template
│   ├── api/
│   │   ├── routes.py        # REST API route handlers
│   │   └── schemas.py       # Pydantic data validation models
│   ├── core/
│   │   ├── config.py        # Settings configuration
│   │   └── constants.py     # Domain constants & risk thresholds
│   ├── data/
│   │   ├── generator.py     # Synthetic SME transaction generator
│   │   └── store.py         # In-memory ledger & scoring state manager
│   ├── ml/
│   │   ├── features.py      # Feature engineering module
│   │   ├── model.py         # Hazard risk scoring & priority ranker
│   │   └── explainer.py     # SHAP feature attribution generator
│   └── tests/
│       └── test_backend.py  # Pytest automated test suite
│
└── frontend/                # Next.js 14 App Router UI Subsystem
    ├── package.json         # Frontend dependencies & scripts
    ├── next.config.mjs      # Next.js configuration & API rewrites
    ├── tailwind.config.js   # Tailwind theme tokens & custom colors
    ├── tsconfig.json        # TypeScript compiler configuration
    ├── app/
    │   ├── globals.css      # Custom styling & glassmorphic tokens
    │   ├── layout.tsx       # Root layout & theme wrapper
    │   └── page.tsx         # Main merchant AR dashboard page
    ├── components/
    │   ├── Navbar.tsx               # Top header with rescore trigger
    │   ├── MetricCards.tsx          # KPI financial summary cards
    │   ├── PriorityActionTable.tsx  # Priority collection queue table
    │   ├── ShapDrawer.tsx           # SHAP risk explanation slide-over
    │   ├── WhatsAppModal.tsx        # 1-click WhatsApp nudge composer
    │   └── CapitalCard.tsx          # RazorpayX Capital credit card
    └── types/
        └── index.ts         # TypeScript interfaces
```
