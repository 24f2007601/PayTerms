"""Feature extraction and engineering for payment risk modeling."""
from typing import Dict, Any, List


def calculate_amount_ratio(amount: float, typical_size: float) -> float:
    """Calculate invoice amount relative to buyer average order size."""
    if typical_size <= 0:
        return 1.0
    return round(amount / typical_size, 3)


def extract_features_for_invoice(
    invoice: Dict[str, Any],
    buyer: Dict[str, Any],
    total_open_portfolio: float = 1.0
) -> Dict[str, float]:
    """Extract quantitative ML feature vector for an invoice."""
    amount = float(invoice.get("amount", 0.0))
    typical_size = float(buyer.get("typicalOrderSize", amount))
    on_time_rate = float(buyer.get("historicalOnTimeRate", 0.8))
    avg_late = float(buyer.get("averageDaysLate", 5.0))
    tenure = float(buyer.get("tenureMonths", 12))
    term_days = float(invoice.get("termDays", 30))
    days_overdue = float(invoice.get("daysOverdue", 0))
    total_invoices = float(buyer.get("totalInvoicesCount", 10))

    concentration = round(amount / max(total_open_portfolio, 1.0), 4)
    amount_ratio = calculate_amount_ratio(amount, typical_size)

    return {
        "on_time_rate": on_time_rate,
        "avg_days_late": avg_late,
        "tenure_months": tenure,
        "amount_ratio": amount_ratio,
        "term_days": term_days,
        "days_overdue": days_overdue,
        "total_invoices": total_invoices,
        "concentration_risk": concentration,
        "invoice_amount": amount
    }


def prepare_training_dataset(
    invoices: List[Dict[str, Any]],
    buyers_map: Dict[str, Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """Build feature rows and target labels from historical paid invoices."""
    dataset = []
    for inv in invoices:
        if inv.get("status") == "PAID":
            buyer = buyers_map.get(inv["buyerId"], {})
            feats = extract_features_for_invoice(inv, buyer)
            delay = float(inv.get("paymentDelayDays", 0.0) or 0.0)
            is_critically_late = 1.0 if delay > 10.0 else 0.0
            feats["target_is_late"] = is_critically_late
            feats["target_delay_days"] = delay
            dataset.append(feats)
    return dataset
