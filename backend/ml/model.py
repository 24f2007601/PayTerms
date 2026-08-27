"""Real Scikit-Learn Hazard Risk Model & Recovery Priority Pipeline."""
import numpy as np
from typing import Dict, Any, Tuple, List, Optional
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler

try:
    from backend.core.constants import (
        HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, CRITICAL_DAYS_LATE_THRESHOLD
    )
except ImportError:
    try:
        from core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, CRITICAL_DAYS_LATE_THRESHOLD
        )
    except ImportError:
        from PayTerms.backend.core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, CRITICAL_DAYS_LATE_THRESHOLD
        )

FEATURE_KEYS = [
    "on_time_rate",
    "avg_days_late",
    "tenure_months",
    "amount_ratio",
    "term_days",
    "days_overdue",
    "total_invoices",
    "concentration_risk"
]


class RiskMLPipeline:
    """Production ML pipeline with classification and regression models."""

    def __init__(self):
        self.scaler = StandardScaler()
        self.classifier = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
        self.regressor = GradientBoostingRegressor(n_estimators=80, max_depth=4, random_state=42)
        self.is_fitted = False
        self.feature_importances_: Dict[str, float] = {}

    def fit(self, training_data: List[Dict[str, Any]]) -> None:
        """Train models on historical SME transaction records."""
        if not training_data or len(training_data) < 5:
            return

        X = []
        y_class = []
        y_delay = []

        for row in training_data:
            x_vec = [float(row.get(k, 0.0)) for k in FEATURE_KEYS]
            X.append(x_vec)
            y_class.append(float(row.get("target_is_late", 0.0)))
            y_delay.append(float(row.get("target_delay_days", 0.0)))

        X_mat = np.array(X)
        X_scaled = self.scaler.fit_transform(X_mat)

        self.classifier.fit(X_scaled, y_class)
        self.regressor.fit(X_scaled, y_delay)
        self.is_fitted = True

        # Store feature importances
        importances = self.classifier.feature_importances_
        self.feature_importances_ = {
            k: float(imp) for k, imp in zip(FEATURE_KEYS, importances)
        }

    def predict(self, features: Dict[str, float]) -> Tuple[float, float, Dict[str, float]]:
        """Predict risk probability (0-1) and expected delay days using trained ML models."""
        x_vec = np.array([[float(features.get(k, 0.0)) for k in FEATURE_KEYS]])

        if not self.is_fitted:
            # Fallback heuristic if not fitted
            on_time = features.get("on_time_rate", 0.8)
            prob = max(0.05, min(0.95, 1.0 - on_time))
            exp_days = features.get("avg_days_late", 5.0)
            return round(prob, 4), round(exp_days, 1), {}

        X_scaled = self.scaler.transform(x_vec)
        # Class 1 probability (Late Payment Default Risk)
        probs = self.classifier.predict_proba(X_scaled)[0]
        prob = float(probs[1]) if len(probs) > 1 else float(probs[0])

        # Predicted expected delay days
        predicted_delay = float(self.regressor.predict(X_scaled)[0])
        days_overdue = float(features.get("days_overdue", 0.0))
        expected_days = max(days_overdue, predicted_delay)

        # Feature contribution scores
        contributions = {}
        means = self.scaler.mean_
        scales = self.scaler.scale_
        for idx, k in enumerate(FEATURE_KEYS):
            val = float(features.get(k, 0.0))
            z_score = (val - means[idx]) / max(scales[idx], 1e-6)
            contributions[k] = round(z_score * self.feature_importances_.get(k, 0.1) * 20.0, 2)

        return round(prob, 4), round(expected_days, 1), contributions


# Global Trained ML Pipeline Instance
ml_pipeline = RiskMLPipeline()


def compute_priority_score(amount: float, risk_score: float, days_overdue: int) -> float:
    """Calculate risk-adjusted recoverable value ranking score."""
    urgency_multiplier = 1.0 + (days_overdue / float(CRITICAL_DAYS_LATE_THRESHOLD))
    priority = amount * (risk_score / 100.0) * urgency_multiplier
    return round(float(priority), 2)


def assign_recommended_action(risk_score: float, days_overdue: int) -> Tuple[str, str]:
    """Determine next best action for merchant outreach based on ML risk."""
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
