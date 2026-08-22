# PayTerms — AI-Powered Delayed Payment Recovery for SME Sellers

**Track 3: AI Revenue Recovery**  
**Author:** Prithivee | **Stack:** Next.js (App Router) + Python FastAPI + XGBoost/Scikit-Learn ML Engine

---

## 📌 Executive Summary

Indian SME sellers routinely extend informal credit (30/60/90-day terms) to their B2B buyers with no systematic way to predict or prioritize collections. **PayTerms** is an AI intelligence layer on top of Razorpay's settlement and invoicing ecosystem that predicts late-payment risk, quantifies recoverable cash flow, explains *why* payments are at risk using SHAP feature attribution, and provides the merchant with an AI-prioritized collection queue and 1-click WhatsApp recovery nudges.

---

## 🚀 Key Features

1. **AI Risk Scoring & Hazard Model (`/backend/ml/model.py`)**:
   - Computes payment default/delay probability `0-100%` and expected delay days.
   - Evaluates buyer punctuality, order size spikes, relationship tenure, and portfolio concentration.

2. **Explainable AI (SHAP Feature Attribution) (`/backend/ml/explainer.py`)**:
   - Transparent reason codes explaining *why* an invoice was flagged (e.g., *"Buyer paid on-time only 35% historically"*, *"Invoice is 2.2x larger than typical order"*).

3. **Risk-Adjusted Priority Queue**:
   - Invoices are ranked by:
     $$\text{Priority Score} = \text{Amount} \times \left(\frac{\text{Risk Score}}{100}\right) \times \left(1 + \frac{\text{Days Overdue}}{15}\right)$$
   - Focuses merchant collection time on maximum recoverable value.

4. **1-Click WhatsApp Recovery Nudges**:
   - Generates contextual friendly, firm, or 2% early-settlement discount templates with pre-populated Razorpay payment links.

5. **RazorpayX Capital Underwriting Integration (`/backend/api/routes.py`)**:
   - Generates merchant receivables health scores (`0-100`) and pre-approves working capital credit lines to bridge cash flow gaps.

---

## 🛠️ Quick Start Guide

### 1. Start Python ML Backend
```bash
# In PayTerms/backend
cd PayTerms/backend
# Activate virtual environment
.\venv\Scripts\activate
# Start FastAPI service
python main.py
```
Backend runs at: `http://127.0.0.1:8000` (API Docs: `http://127.0.0.1:8000/api/v1/docs`)

### 2. Start Next.js Frontend
```bash
# In PayTerms/frontend
cd PayTerms/frontend
npm run dev
```
Dashboard runs at: `http://localhost:3000`

### 3. Run Automated Test Suite
```bash
.\PayTerms\backend\venv\Scripts\python.exe -m pytest PayTerms/backend/tests/test_backend.py
```
