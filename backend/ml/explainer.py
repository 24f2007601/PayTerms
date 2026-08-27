"""Explainable AI (SHAP-style) feature attribution generator."""
from typing import Dict, List, Any, Optional


def generate_feature_explanations(
    features: Dict[str, float],
    risk_score: float,
    ml_contributions: Optional[Dict[str, float]] = None
) -> List[Dict[str, Any]]:
    """Convert ML model feature contributions into plain-language SHAP attributions."""
    on_time = features.get("on_time_rate", 0.8)
    avg_late = features.get("avg_days_late", 5.0)
    amount_ratio = features.get("amount_ratio", 1.0)
    days_overdue = features.get("days_overdue", 0.0)
    tenure = features.get("tenure_months", 12.0)
    concentration = features.get("concentration_risk", 0.05)

    contributions = ml_contributions or {}
    reasons: List[Dict[str, Any]] = []

    # 1. On-time rate factor
    on_time_impact = contributions.get("on_time_rate", (0.75 - on_time) * 35.0)
    if on_time < 0.70:
        reasons.append({
            "featureKey": "HISTORICAL_ON_TIME_RATE",
            "featureLabel": "Historical Payment Rate",
            "impactScore": round(abs(on_time_impact), 1),
            "isRiskIncreasing": True,
            "explanation": f"Buyer historically paid on-time only {int(on_time*100)}% of past orders."
        })
    elif on_time >= 0.88:
        reasons.append({
            "featureKey": "HISTORICAL_ON_TIME_RATE",
            "featureLabel": "Punctual Payment Track Record",
            "impactScore": round(-abs(on_time_impact), 1),
            "isRiskIncreasing": False,
            "explanation": f"High historical punctuality record ({int(on_time*100)}% on-time payment)."
        })

    # 2. Average delay factor
    avg_late_impact = contributions.get("avg_days_late", avg_late * 0.8)
    if avg_late >= 8.0:
        reasons.append({
            "featureKey": "AVERAGE_DAYS_LATE",
            "featureLabel": "Historical Delay Pattern",
            "impactScore": round(abs(avg_late_impact), 1),
            "isRiskIncreasing": True,
            "explanation": f"Past orders averaged {int(avg_late)} days delay past due date."
        })

    # 3. Order size ratio factor
    ratio_impact = contributions.get("amount_ratio", (amount_ratio - 1.0) * 15.0)
    if amount_ratio >= 1.35:
        reasons.append({
            "featureKey": "ORDER_SIZE_SPIKE",
            "featureLabel": "Unusual Order Spike",
            "impactScore": round(abs(ratio_impact), 1),
            "isRiskIncreasing": True,
            "explanation": f"Invoice amount is {amount_ratio:.1f}x larger than buyer's typical order size."
        })

    # 4. Days overdue factor
    overdue_impact = contributions.get("days_overdue", days_overdue * 2.2)
    if days_overdue > 0:
        reasons.append({
            "featureKey": "DAYS_OVERDUE",
            "featureLabel": "Currently Past Due Date",
            "impactScore": round(abs(overdue_impact), 1),
            "isRiskIncreasing": True,
            "explanation": f"Invoice is already {int(days_overdue)} days overdue."
        })

    # 5. Concentration risk factor
    conc_impact = contributions.get("concentration_risk", concentration * 80.0)
    if concentration >= 0.10:
        reasons.append({
            "featureKey": "PORTFOLIO_CONCENTRATION",
            "featureLabel": "Receivables Exposure",
            "impactScore": round(abs(conc_impact), 1),
            "isRiskIncreasing": True,
            "explanation": f"Accounts for {concentration*100:.1f}% of merchant's total open receivables."
        })

    # 6. Buyer tenure factor
    tenure_impact = contributions.get("tenure_months", -tenure * 0.3)
    if tenure >= 20:
        reasons.append({
            "featureKey": "BUYER_TENURE",
            "featureLabel": "Relationship Tenure",
            "impactScore": round(-abs(tenure_impact), 1),
            "isRiskIncreasing": False,
            "explanation": f"Established customer relationship of {int(tenure)} months."
        })

    reasons.sort(key=lambda x: abs(x["impactScore"]), reverse=True)
    return reasons[:4]
