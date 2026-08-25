# PayTerms — Comprehensive Codebase & File Functioning Reference

**Track 3: AI Revenue Recovery** | **Author:** Prithivee | **Doc Version:** 1.0.0

---

## Table of Contents

1. [Overview & Architecture Summary](#1-overview--architecture-summary)
2. [Backend Architecture (`/PayTerms/backend/`)](#2-backend-architecture-paytermsbackend)
   - [Core Infrastructure & API Entrypoint](#21-core-infrastructure--api-entrypoint)
   - [Data & Simulation Subsystem](#22-data--simulation-subsystem)
   - [Machine Learning & Explainability Subsystem](#23-machine-learning--explainability-subsystem)
   - [Automated Testing Suite](#24-automated-testing-suite)
3. [Frontend Architecture (`/PayTerms/frontend/`)](#3-frontend-architecture-paytermsfrontend)
   - [Configuration & Build System](#31-configuration--build-system)
   - [App Router & Layout](#32-app-router--layout)
   - [UI Components & Design System](#33-ui-components--design-system)
4. [Root Documentation & Configuration Files](#4-root-documentation--configuration-files)

---

## 1. Overview & Architecture Summary

**PayTerms** is an AI-powered Accounts Receivable (AR) intelligence layer built for Indian SME sellers extending informal credit (30/60/90-day terms). It solves working-capital leakage by using machine learning models to predict payment default risk, explain risk drivers using SHAP feature attribution, rank invoices by risk-adjusted recoverable value, and provide 1-click WhatsApp payment recovery workflows.

---

## 2. Backend Architecture (`/PayTerms/backend/`)

### 2.1 Core Infrastructure & API Entrypoint

#### 📄 [`backend/main.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/main.py)
* **Functioning**: Serving as the primary FastAPI execution entry point, `main.py` initializes the web server, configures CORS middleware, registers error handlers, and mounts API routes.
* **Code Mechanics**:
  * Adds workspace root to `sys.path` to enable clean absolute package imports across Python environments.
  * Configures `CORSMiddleware` with allowed origins from `settings.corsOrigins` (`http://localhost:3000`).
  * Mounts a global exception handler returning a standardized error JSON shape (`{ "error": { "code", "message", "details" } }`).
  * Mounts API router at prefix `/api/v1` and starts `uvicorn` on `0.0.0.0:8000`.

#### 📄 [`backend/core/constants.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/core/constants.py)
* **Functioning**: Defines domain-level thresholds, invoice status strings, risk score cutoffs, and RazorpayX Capital underwriting parameters.
* **Code Mechanics**:
  * `HIGH_RISK_THRESHOLD = 70.0`, `MEDIUM_RISK_THRESHOLD = 40.0`, `CRITICAL_DAYS_LATE_THRESHOLD = 15`.
  * Status constants: `STATUS_OPEN = "OPEN"`, `STATUS_PAID = "PAID"`, `STATUS_OVERDUE = "OVERDUE"`.
  * Capital parameters: `CAPITAL_MIN_HEALTH_SCORE = 65.0`, `CAPITAL_MAX_CREDIT_MULTIPLIER = 0.35`.

#### 📄 [`backend/core/config.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/core/config.py)
* **Functioning**: Manages runtime settings via a Pydantic `Settings` model.
* **Code Mechanics**:
  * Stores project name, API version string `/api/v1`, CORS allowed origins, and environment flag (`isDevelopment = True`).

#### 📄 [`backend/api/schemas.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/api/schemas.py)
* **Functioning**: Defines strong data contracts and validation rules for REST payloads using Pydantic v2.
* **Key Pydantic Models**:
  * `ShapReason`: Structure for feature attributions (`featureKey`, `featureLabel`, `impactScore`, `isRiskIncreasing`, `explanation`).
  * `InvoiceItem`: Complete representation of an invoice including ML risk score, priority rank score, recommended action, and SHAP reasons.
  * `SummaryMetrics`: Merchant portfolio KPIs (Total AR, High-Risk AR, Projected Recovery Lift, Receivables Health Index).
  * `CapitalHealthResponse`: Underwriting signals exposed for RazorpayX Capital credit line pre-approval.
  * `ErrorResponse`: Standardized JSON error payload.

#### 📄 [`backend/api/routes.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/api/routes.py)
* **Functioning**: Contains FastAPI HTTP route handlers for merchant analytics, invoice querying, payment resolution, and ML rescoring.
* **Key Endpoints**:
  * `GET /api/v1/summary`: Returns merchant financial KPIs and health index.
  * `GET /api/v1/invoices`: Returns open invoices with risk filtering (`ALL`, `HIGH`, `MEDIUM`, `LOW`), search, and sorting (`priority`, `amount`, `risk`, `overdue`).
  * `GET /api/v1/invoices/{id}`: Returns full details and SHAP breakdown for a single invoice.
  * `POST /api/v1/invoices/{id}/resolve`: Marks an invoice as settled/paid and triggers the ML feedback loop.
  * `GET /api/v1/capital/health`: Returns RazorpayX Capital credit line eligibility and approved credit limits.
  * `POST /api/v1/rescore`: Manually triggers a complete ML rescoring pass over all active invoices.

---

### 2.2 Data & Simulation Subsystem

#### 📄 [`backend/data/generator.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/data/generator.py)
* **Functioning**: Generates a high-fidelity synthetic B2B transaction dataset modeled after Anil's Wholesale Manufacturing persona (textiles & hosiery).
* **Code Mechanics**:
  * `create_buyer_profiles()`: Generates 20+ realistic B2B buyer accounts categorized into show-rooms, regional wholesalers, and boutique chains with reliability tiers (`TIER_A`, `TIER_B`, `TIER_C`), historical on-time payment rates ($20\% - 98\%$), and average delay days.
  * `generate_single_invoice()`: Creates invoice records with realistic order size variations ($0.7x - 2.4x$ of buyer typical order size), payment terms (30, 60, 90 days), issue dates, and historical payment delays.
  * Saves generated output to `synthetic_dataset.json`.

#### 📄 [`backend/data/store.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/data/store.py)
* **Functioning**: Acts as the central in-memory data store, managing merchant, buyer, and invoice state, triggering machine learning model training, and handling feedback loops.
* **Code Mechanics**:
  * `initialize_store()`: Loads dataset from disk (or generates new data) and calls `train_ml_models()`.
  * `train_ml_models()`: Extracts historical paid transactions via `prepare_training_dataset` and trains the `ml_pipeline` scikit-learn models.
  * `resolve_invoice()`: Updates invoice status to `PAID`, adds the transaction to the training pool, and automatically **retrains the ML model in real-time**.
  * `recompute_scores()`: Passes active open invoices through `ml_pipeline.predict()` and updates priority scores and SHAP reason cards.

---

### 2.3 Machine Learning & Explainability Subsystem

#### 📄 [`backend/ml/features.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/ml/features.py)
* **Functioning**: Handles feature extraction and training matrix preparation for the machine learning models.
* **Code Mechanics**:
  * `extract_features_for_invoice()`: Extracts 8 quantitative feature vectors:
    1. `on_time_rate`: Buyer historical punctuality rate ($0.0 - 1.0$)
    2. `avg_days_late`: Average delay days past due date
    3. `tenure_months`: Buyer tenure length in months
    4. `amount_ratio`: Invoice amount / buyer typical order size
    5. `term_days`: Extended credit term (30, 60, 90 days)
    6. `days_overdue`: Days currently past due date
    7. `total_invoices`: Total order volume history count
    8. `concentration_risk`: Invoice amount / total merchant open receivables
  * `prepare_training_dataset()`: Extracts historical paid transactions into feature rows ($X$) and target labels ($y_{\text{class}}$ for default risk $>10\text{d}$ and $y_{\text{delay}}$ for continuous delay days).

#### 📄 [`backend/ml/model.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/ml/model.py)
* **Functioning**: Implements the `RiskMLPipeline` class powered by Scikit-Learn models for default risk classification and delay days regression.
* **Code Mechanics**:
  * **Classifier**: Scikit-learn `RandomForestClassifier(n_estimators=100, max_depth=5)` predicting $P(\text{Late} > 10\text{d})$.
  * **Regressor**: Scikit-learn `GradientBoostingRegressor(n_estimators=80, max_depth=4)` predicting continuous expected delay days.
  * **Scaler**: `StandardScaler()` normalizing feature matrices.
  * `predict()`: Computes default risk probability ($0-1$), expected delay days, and scaled z-score feature contribution matrices.
  * `compute_priority_score()`: Calculates risk-adjusted recoverable value ranking score:
    $$\text{Priority Score} = \text{Amount} \times \left(\frac{\text{Risk Score}}{100}\right) \times \left(1 + \frac{\text{Days Overdue}}{15}\right)$$

#### 📄 [`backend/ml/explainer.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/ml/explainer.py)
* **Functioning**: Converts raw ML model feature contributions into plain-language SHAP-style explainability reason cards.
* **Code Mechanics**:
  * `generate_feature_explanations()`: Decomposes model contribution weights into human-readable cards (e.g., *"Buyer historically paid on-time only 35% of past orders (+24.5 PTS)"*, *"Established customer relationship of 36 months (-12.0 PTS)"*).
  * Sorts reasons by absolute impact score and returns top 4 factors.

---

### 2.4 Automated Testing Suite

#### 📄 [`backend/tests/test_backend.py`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/backend/tests/test_backend.py)
* **Functioning**: Pytest test suite validating data generation, feature engineering, ML model training, SHAP explanations, and store resolution workflows.
* **Test Coverage**:
  * `test_synthetic_data_generation`: Verifies synthetic dataset structure.
  * `test_feature_extraction_and_ratio`: Tests feature vector values.
  * `test_scikit_learn_ml_pipeline`: Tests `ml_pipeline.fit()` and `ml_pipeline.predict()`.
  * `test_shap_explanations`: Validates SHAP output structure.
  * `test_store_and_summary_metrics`: Verifies real-time resolution feedback loop and metrics calculation.

---

## 3. Frontend Architecture (`/PayTerms/frontend/`)

### 3.1 Configuration & Build System

#### 📄 [`frontend/package.json`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/package.json)
* **Functioning**: Defines Node.js dependencies, scripts (`dev`, `build`, `start`, `lint`), and frontend package versions.
* **Dependencies**: Next.js 14, React 18, Tailwind CSS 3.4, Lucide React, Framer Motion, TypeScript.

#### 📄 [`frontend/next.config.mjs`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/next.config.mjs)
* **Functioning**: Next.js configuration enabling strict mode and API rewrites.
* **Code Mechanics**: Configures rewrites mapping `/api/v1/:path*` to `http://127.0.0.1:8000/api/v1/:path*`.

#### 📄 [`frontend/tailwind.config.js`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/tailwind.config.js)
* **Functioning**: Configures the **Technical Neo-Brutalist & Minimalist Neutral Design System**.
* **Design Tokens**:
  * Neutral canvas background: `brutal.bg` (`#F4F4F5`).
  * Pure white card surface: `brutal.surface` (`#FFFFFF`).
  * High-contrast borders: `brutal.dark` (`#09090B`).
  * Singular accent: **Brutalist Electric Yellow** (`brutal.yellow = "#FFE600"`).
  * Hard drop shadows: `shadow-brutal` (`4px 4px 0px 0px #09090B`), `shadow-brutal-lg` (`6px 6px 0px 0px #09090B`).
  * Typography: `Geist` body font, `Outfit` display headlines, `JetBrains Mono` code/metrics.

#### 📄 [`frontend/postcss.config.js`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/postcss.config.js)
* **Functioning**: Registers Tailwind CSS and Autoprefixer PostCSS plugins.

#### 📄 [`frontend/tsconfig.json`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/tsconfig.json)
* **Functioning**: TypeScript compiler configuration defining path aliases (`@/*` mapping to root).

#### 📄 [`frontend/types/index.ts`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/types/index.ts)
* **Functioning**: TypeScript interfaces matching backend Pydantic models (`InvoiceItem`, `SummaryMetrics`, `ShapReason`, `CapitalHealth`).

---

### 3.2 App Router & Layout

#### 📄 [`frontend/app/globals.css`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/app/globals.css)
* **Functioning**: Global CSS file registering Tailwind directives, font imports (`JetBrains Mono`, `Outfit`, `Geist`), Neo-Brutalist utility classes (`.brutal-card`, `.brutal-btn-yellow`), and `.flaticon-box` UI containers.

#### 📄 [`frontend/app/layout.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/app/layout.tsx)
* **Functioning**: Root HTML layout component rendering global page wrapper, metadata tags, and body background (`#F4F4F5`).

#### 📄 [`frontend/app/page.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/app/page.tsx)
* **Functioning**: Main Merchant AR Dashboard page connecting UI components to backend REST API endpoints.
* **Code Mechanics**:
  * `fetchData()`: Fetches summary metrics, priority invoice queue, and capital health in parallel.
  * `handleRescore()`: Calls `POST /api/v1/rescore` to trigger ML model re-training.
  * `handleResolveInvoice()`: Optimistically marks invoice resolved and triggers backend feedback loop.
  * State management for risk filters (`ALL`, `HIGH`, `MEDIUM`, `LOW`), search query, and modal drawers.

---

### 3.3 UI Components & Design System

#### 📄 [`frontend/components/Navbar.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/Navbar.tsx)
* **Functioning**: Top navigation header displaying PayTerms branding, Track 3 badge, merchant profile, and `RESCORE ML` action button.
* **Styling**: Neo-Brutalist 2px dark bottom border (`border-b-2 border-[#09090B]`), flaticon box badge, and electric yellow trigger button (`brutal-btn-yellow`).

#### 📄 [`frontend/components/MetricCards.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/MetricCards.tsx)
* **Functioning**: Renders 4 high-level financial KPI cards:
  1. Total Outstanding AR (₹)
  2. Capital At Severe Risk (₹)
  3. Projected Recovery Lift (+22%)
  4. Receivables Health Index (0-100 with progress indicator)
* **Styling**: Neo-Brutalist cards with 2px borders, hard shadows, and flaticon UI icon boxes.

#### 📄 [`frontend/components/CapitalCard.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/CapitalCard.tsx)
* **Functioning**: Displays RazorpayX Capital pre-underwritten instant working capital credit line banner.
* **Features**: Displays pre-approved credit limit, monthly interest rate, underwriting risk drivers, and 1-click credit activation button.

#### 📄 [`frontend/components/PriorityActionTable.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/PriorityActionTable.tsx)
* **Functioning**: Renders the AI-prioritized collection queue table.
* **Features**:
  * Ranked by risk-adjusted recoverable value.
  * Risk status pills (High Risk Rose, Medium Risk Amber, Low Risk Emerald).
  * Top SHAP reason code inspector trigger.
  * Quick action buttons for 1-click WhatsApp Nudge and Mark Paid resolution.
  * Risk level filter tabs and live search bar.

#### 📄 [`frontend/components/ShapDrawer.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/ShapDrawer.tsx)
* **Functioning**: Slide-out / modal drawer displaying detailed SHAP feature attributions for a selected invoice.
* **Features**:
  * High-contrast factor cards (Rose `#FFE4E6` for risk-increasing, Emerald `#D1FAE5` for risk-reducing).
  * Exact impact points (`+24.5 PTS`).
  * Recommended collection strategy.

#### 📄 [`frontend/components/WhatsAppModal.tsx`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/frontend/components/WhatsAppModal.tsx)
* **Functioning**: Interactive modal allowing merchants to compose personalized WhatsApp messages for overdue buyers.
* **Features**:
  * 3 Tone presets: **Friendly Reminder**, **Firm Due Notice**, **2% Early-Settlement Discount**.
  * Pre-populated Razorpay payment link (`https://rzp.io/i/...`).
  * 1-Click Copy Text & Open WhatsApp Web buttons.

---

## 4. Root Documentation & Configuration Files

#### 📄 [`PayTerms/README.md`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/README.md)
* **Functioning**: Main project readme containing executive summary, key features, quickstart guide, and API reference.

#### 📄 [`PayTerms/ARCHITECTURE.md`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/ARCHITECTURE.md)
* **Functioning**: In-depth architectural design specification with Mermaid sequence & component diagrams, mathematical hazard equations, data flows, and module maps.

#### 📄 [`PayTerms/DEPLOYMENT.md`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/DEPLOYMENT.md)
* **Functioning**: Step-by-step production deployment guide covering local setup, Railway/Vercel cloud deployments, Docker containerization, and production security checklists.

#### 📄 [`PayTerms/prd.md`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/prd.md)
* **Functioning**: Product Requirements Document for Track 3 — AI Revenue Recovery.

#### 📄 [`PayTerms/.gitignore`](file:///c:/Users/prith/Projects/razorpay_buildathon/PayTerms/.gitignore) & [`/.gitignore`](file:///c:/Users/prith/Projects/razorpay_buildathon/.gitignore)
* **Functioning**: Git exclusion rules preventing virtual environments (`venv/`), build output (`.next/`), dataset caches (`synthetic_dataset.json`), `.agents/` configs, and environment secrets (`.env`) from being committed.
