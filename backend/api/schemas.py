"""Pydantic data validation schemas for PayTerms API."""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ShapReason(BaseModel):
    """Explainability factor for risk score."""
    featureKey: str
    featureLabel: str
    impactScore: float
    isRiskIncreasing: bool
    explanation: str


class BuyerProfile(BaseModel):
    """B2B Buyer Profile model."""
    id: str
    name: str
    category: str
    tenureMonths: int
    historicalOnTimeRate: float
    averageDaysLate: float
    totalInvoicesCount: int
    lifetimeValue: float
    reliabilityTier: str


class InvoiceItem(BaseModel):
    """Invoice with AI risk scoring and prioritization attributes."""
    id: str
    invoiceNumber: str
    buyerId: str
    buyerName: str
    amount: float
    issuedDate: str
    dueDate: str
    termDays: int
    status: str
    daysOverdue: int
    riskScore: float  # 0 to 100
    expectedDaysLate: float
    priorityScore: float  # Recoverable value * Risk * Urgency
    recommendedAction: str
    actionDetails: str
    reasons: List[ShapReason]
    isResolved: bool = False


class SummaryMetrics(BaseModel):
    """High-level merchant financial health and receivables metrics."""
    totalReceivables: float
    highRiskAmount: float
    mediumRiskAmount: float
    lowRiskAmount: float
    openInvoicesCount: int
    highRiskInvoicesCount: int
    averageDSO: float
    projectedRecoverableLift: float
    receivablesHealthScore: float


class CapitalHealthResponse(BaseModel):
    """RazorpayX Capital underwriting signals and credit eligibility."""
    merchantId: str
    merchantName: str
    receivablesHealthScore: float
    isEligibleForCapital: bool
    preApprovedCreditLimit: float
    interestRateMonthly: float
    recommendedAction: str
    riskDrivers: List[str]


class ResolveInvoiceRequest(BaseModel):
    """Payload to mark an invoice resolved."""
    resolutionType: str = Field(default="PAID_IN_FULL")
    notes: Optional[str] = None


class StandardApiResponse(BaseModel):
    """Standard API response wrapper."""
    success: bool
    data: Optional[Any] = None
    message: Optional[str] = None


class ApiErrorDetail(BaseModel):
    """Structured error payload."""
    code: str
    message: str
    details: Optional[Dict[str, Any]] = None


class ErrorResponse(BaseModel):
    """Consistent API Error shape."""
    error: ApiErrorDetail
