"""Hazard Risk Model and Recovery Priority Ranker."""
import math
from typing import Dict, Any, Tuple
from PayTerms.backend.core.constants import (
    HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, CRITICAL_DAYS_LATE_THRESHOLD
)


def calculate_risk_probability(features: Dict[str, float]) -> float:
    """Calculate payment default/delay hazard probability (0.0 to 1.0)."""
    on_time = features.get("on_time_rate", 0.8)
    avg_late = features.get("avg_days_late", 5.0)
    amount_ratio = features.get("amount_ratio", 1.0)
    days_overdue = features.get("days_overdue", 0.0)
    tenure_months = features.get("tenure_months", 12.0)
    concentration = features.get("concentration_risk", 0.05)

    # Base hazard logits
    logit = (
        - 3.2 * on_time
        + 0.09 * avg_late
        + 0.85 * max(0.0, amount_ratio - 1.0)
        + 0.12 * days_overdue
        - 0.02 * min(36.0, tenure_months)
        + 4.5 * concentration
    )

    prob = 1.0 / (1.0 + math.exp(-logit))
    return round(float(prob), 4)


def predict_expected_days_late(features: Dict[str, float], risk_prob: float) -> float:
    """Estimate expected delayed days past due date."""
    avg_late = features.get("avg_days_late", 5.0)
    days_overdue = features.get("days_overdue", 0.0)
    amount_ratio = features.get("amount_ratio", 1.0)

    base_expected = avg_late * (0.6 + 0.8 * risk_prob)
    size_penalty = max(0.0, (amount_ratio - 1.0) * 4.0)
    total_expected = max(days_overdue, base_expected + size_penalty)
    return round(float(total_expected), 1)


def compute_priority_score(amount: float, risk_score: float, days_overdue: int) -> float:
    """Calculate risk-adjusted recoverable value ranking score."""
    urgency_multiplier = 1.0 + (days_overdue / float(CRITICAL_DAYS_LATE_THRESHOLD))
    priority = amount * (risk_score / 100.0) * urgency_multiplier
    return round(float(priority), 2)


def assign_recommended_action(risk_score: float, days_overdue: int) -> Tuple[str, str]:
    """Determine next best action for merchant outreach."""
    if days_overdue >= CRITICAL_DAYS_LATE_THRESHOLD or risk_score >= HIGH_RISK_THRESHOLD:
        return (
            "Urgent Direct Call & Settlement Plan",
            "High risk of prolonged capital lockup. Offer 2% instant settlement discount or split into weekly tranches."
        )
    if risk_score >= MEDIUM_RISK_THRESHOLD or days_overdue > 0:
        return (
            "Send WhatsApp Friendly Nudge",
            "Moderate delay risk. Send automated Razorpay payment link with friendly reminder on upcoming ledger close."
        )
    return (
        "Standard Automated Reminder",
        "Low risk profile. Standard invoice due date reminder via SMS/Email 3 days prior."
    )
