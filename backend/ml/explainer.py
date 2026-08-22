"""Explainable AI (XAI) feature attribution generator for risk scores."""
from typing import Dict, List, Any


def generate_feature_explanations(
    features: Dict[str, float],
    risk_score: float
) -> List[Dict[str, Any]]:
    """Generate SHAP-style human-readable feature attributions for risk score."""
    on_time = features.get("on_time_rate", 0.8)
    avg_late = features.get("avg_days_late", 5.0)
    amount_ratio = features.get("amount_ratio", 1.0)
    days_overdue = features.get("days_overdue", 0.0)
    tenure = features.get("tenure_months", 12.0)
    concentration = features.get("concentration_risk", 0.05)

    reasons: List[Dict[str, Any]] = []

    # 1. On-Time Payment Track Record
    if on_time < 0.70:
        impact = round((0.85 - on_time) * 45.0, 1)
        reasons.append({
            "featureKey": "HISTORICAL_ON_TIME_RATE",
            "featureLabel": "Historical Payment Rate",
            "impactScore": impact,
            "isRiskIncreasing": True,
            "explanation": f"Buyer historically paid on-time only {int(on_time*100)}% of orders."
        })
    elif on_time >= 0.90:
        reasons.append({
            "featureKey": "HISTORICAL_ON_TIME_RATE",
            "featureLabel": "High Punctuality",
            "impactScore": -12.0,
            "isRiskIncreasing": False,
            "explanation": f"High reliability track record ({int(on_time*100)}% on-time payment)."
        })

    # 2. Average Delay
    if avg_late >= 10.0:
        impact = round(min(30.0, avg_late * 0.9), 1)
        reasons.append({
            "featureKey": "AVERAGE_DAYS_LATE",
            "featureLabel": "Past Delay Pattern",
            "impactScore": impact,
            "isRiskIncreasing": True,
            "explanation": f"Past orders averaged {int(avg_late)} days delayed past due date."
        })

    # 3. Order Spike Ratio
    if amount_ratio >= 1.4:
        impact = round((amount_ratio - 1.0) * 16.0, 1)
        reasons.append({
            "featureKey": "ORDER_SIZE_SPIKE",
            "featureLabel": "Unusually Large Order",
            "impactScore": impact,
            "isRiskIncreasing": True,
            "explanation": f"Invoice amount is {amount_ratio:.1f}x larger than buyer's typical volume."
        })

    # 4. Overdue Aging
    if days_overdue > 0:
        impact = round(days_overdue * 2.5, 1)
        reasons.append({
            "featureKey": "DAYS_OVERDUE",
            "featureLabel": "Currently Past Due",
            "impactScore": impact,
            "isRiskIncreasing": True,
            "explanation": f"Invoice is already {int(days_overdue)} days overdue."
        })

    # 5. Concentration Risk
    if concentration >= 0.12:
        reasons.append({
            "featureKey": "PORTFOLIO_CONCENTRATION",
            "featureLabel": "Portfolio Exposure",
            "impactScore": 14.0,
            "isRiskIncreasing": True,
            "explanation": f"Accounts for {concentration*100:.1f}% of total open receivables."
        })

    # 6. Relationship Tenure
    if tenure >= 24:
        reasons.append({
            "featureKey": "BUYER_TENURE",
            "featureLabel": "Relationship Tenure",
            "impactScore": -8.5,
            "isRiskIncreasing": False,
            "explanation": f"Long-term relationship of {int(tenure)} months."
        })

    # Sort reasons by absolute impact
    reasons.sort(key=lambda x: abs(x["impactScore"]), reverse=True)
    return reasons[:4]
