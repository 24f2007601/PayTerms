"""API routes for PayTerms backend service."""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

try:
    from backend.data.store import store
    from backend.api.schemas import (
        SummaryMetrics, InvoiceItem, BuyerProfile,
        CapitalHealthResponse, ResolveInvoiceRequest,
        StandardApiResponse, ErrorResponse
    )
    from backend.core.constants import (
        HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD,
        CAPITAL_MIN_HEALTH_SCORE, CAPITAL_MAX_CREDIT_MULTIPLIER
    )
except ImportError:
    try:
        from data.store import store
        from api.schemas import (
            SummaryMetrics, InvoiceItem, BuyerProfile,
            CapitalHealthResponse, ResolveInvoiceRequest,
            StandardApiResponse, ErrorResponse
        )
        from core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD,
            CAPITAL_MIN_HEALTH_SCORE, CAPITAL_MAX_CREDIT_MULTIPLIER
        )
    except ImportError:
        from PayTerms.backend.data.store import store
        from PayTerms.backend.api.schemas import (
            SummaryMetrics, InvoiceItem, BuyerProfile,
            CapitalHealthResponse, ResolveInvoiceRequest,
            StandardApiResponse, ErrorResponse
        )
        from PayTerms.backend.core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD,
            CAPITAL_MIN_HEALTH_SCORE, CAPITAL_MAX_CREDIT_MULTIPLIER
        )

router = APIRouter()


@router.get("/health", tags=["System"])
def get_health_status():
    """Health check endpoint."""
    return {"status": "HEALTHY", "version": "1.0.0", "service": "PayTerms API"}


@router.get("/summary", response_model=SummaryMetrics, tags=["Merchant Analytics"])
def get_summary_metrics():
    """Retrieve high-level merchant receivables summary and health score."""
    return store.calculate_summary_metrics()


@router.get("/invoices", response_model=List[InvoiceItem], tags=["Invoices"])
def list_invoices(
    risk_level: Optional[str] = Query(None, description="Filter by risk: ALL, HIGH, MEDIUM, LOW"),
    search: Optional[str] = Query(None, description="Search by buyer name or invoice number"),
    sort_by: str = Query("priority", description="Sort by: priority, amount, risk, overdue")
):
    """Fetch open/overdue invoices with risk scores, explainability, and priority rankings."""
    invoices = store.get_open_invoices()

    # Filter by risk level
    if risk_level and risk_level.upper() != "ALL":
        rl = risk_level.upper()
        if rl == "HIGH":
            invoices = [i for i in invoices if i.get("riskScore", 0) >= HIGH_RISK_THRESHOLD]
        elif rl == "MEDIUM":
            invoices = [i for i in invoices if MEDIUM_RISK_THRESHOLD <= i.get("riskScore", 0) < HIGH_RISK_THRESHOLD]
        elif rl == "LOW":
            invoices = [i for i in invoices if i.get("riskScore", 0) < MEDIUM_RISK_THRESHOLD]

    # Search filter
    if search:
        query = search.strip().lower()
        invoices = [
            i for i in invoices
            if query in i.get("buyerName", "").lower() or query in i.get("invoiceNumber", "").lower()
        ]

    # Sort
    if sort_by == "amount":
        invoices.sort(key=lambda x: x.get("amount", 0.0), reverse=True)
    elif sort_by == "risk":
        invoices.sort(key=lambda x: x.get("riskScore", 0.0), reverse=True)
    elif sort_by == "overdue":
        invoices.sort(key=lambda x: x.get("daysOverdue", 0), reverse=True)
    else:  # priority default
        invoices.sort(key=lambda x: x.get("priorityScore", 0.0), reverse=True)

    return invoices


@router.get("/invoices/{inv_id}", response_model=InvoiceItem, tags=["Invoices"])
def get_single_invoice(inv_id: str):
    """Fetch a single invoice with full SHAP attribution reasons."""
    inv = store.get_invoice_by_id(inv_id)
    if not inv:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "INVOICE_NOT_FOUND", "message": f"Invoice {inv_id} was not found."}}
        )
    return inv


@router.post("/invoices/{inv_id}/resolve", response_model=InvoiceItem, tags=["Invoices"])
def resolve_invoice_status(inv_id: str, payload: ResolveInvoiceRequest):
    """Mark an invoice resolved/paid and trigger model feedback loop."""
    resolved = store.resolve_invoice(inv_id, notes=payload.notes)
    if not resolved:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "INVOICE_NOT_FOUND", "message": f"Invoice {inv_id} could not be resolved."}}
        )
    return resolved


@router.get("/buyers", response_model=List[BuyerProfile], tags=["Buyers"])
def list_buyers():
    """List all registered B2B buyer profiles with reliability metrics."""
    return store.get_buyers()


@router.get("/capital/health", response_model=CapitalHealthResponse, tags=["RazorpayX Capital"])
def get_capital_underwriting_signals():
    """Expose receivables health metrics for RazorpayX Capital credit lines."""
    merchant = store.get_merchant()
    summary = store.calculate_summary_metrics()
    health_score = summary["receivablesHealthScore"]
    is_eligible = health_score >= CAPITAL_MIN_HEALTH_SCORE

    pre_approved_limit = round(summary["totalReceivables"] * CAPITAL_MAX_CREDIT_MULTIPLIER, -3) if is_eligible else 0.0
    interest_rate = 1.15 if health_score >= 80.0 else 1.45

    drivers = []
    if summary["highRiskAmount"] > 0:
        drivers.append(f"₹{summary['highRiskAmount']:,.0f} at risk in overdue accounts.")
    if health_score >= CAPITAL_MIN_HEALTH_SCORE:
        drivers.append("Strong portfolio turnover and healthy buyer diversification.")
    else:
        drivers.append("Concentration in delayed tier-C receivables impacting working capital.")

    return {
        "merchantId": merchant.get("id", "MERCH-001"),
        "merchantName": merchant.get("name", "Merchant"),
        "receivablesHealthScore": health_score,
        "isEligibleForCapital": is_eligible,
        "preApprovedCreditLimit": pre_approved_limit,
        "interestRateMonthly": interest_rate,
        "recommendedAction": "Unlock Instant Working Capital Credit Line" if is_eligible else "Reduce High-Risk Receivables to Qualify",
        "riskDrivers": drivers
    }


@router.post("/rescore", response_model=StandardApiResponse, tags=["ML Operations"])
def trigger_rescoring():
    """Manually re-run ML scoring and priority ranking over all open invoices."""
    store.recompute_scores()
    return {"success": True, "message": "All open invoices successfully rescored."}
