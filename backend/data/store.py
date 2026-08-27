"""In-memory data store and ledger manager for PayTerms with ML model training."""
import os
import json
from typing import Dict, List, Any, Optional

try:
    from backend.data.generator import generate_synthetic_dataset
    from backend.ml.features import extract_features_for_invoice, prepare_training_dataset
    from backend.ml.model import (
        ml_pipeline,
        compute_priority_score,
        assign_recommended_action
    )
    from backend.ml.explainer import generate_feature_explanations
    from backend.core.constants import (
        HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, STATUS_PAID
    )
except ImportError:
    try:
        from data.generator import generate_synthetic_dataset
        from ml.features import extract_features_for_invoice, prepare_training_dataset
        from ml.model import (
            ml_pipeline,
            compute_priority_score,
            assign_recommended_action
        )
        from ml.explainer import generate_feature_explanations
        from core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, STATUS_PAID
        )
    except ImportError:
        from PayTerms.backend.data.generator import generate_synthetic_dataset
        from PayTerms.backend.ml.features import extract_features_for_invoice, prepare_training_dataset
        from PayTerms.backend.ml.model import (
            ml_pipeline,
            compute_priority_score,
            assign_recommended_action
        )
        from PayTerms.backend.ml.explainer import generate_feature_explanations
        from PayTerms.backend.core.constants import (
            HIGH_RISK_THRESHOLD, MEDIUM_RISK_THRESHOLD, STATUS_PAID
        )


class LedgerStore:
    """Manages merchant, buyer, and invoice state with scikit-learn ML training."""

    def __init__(self):
        self._dataset: Dict[str, Any] = {}
        self._buyers_map: Dict[str, Dict[str, Any]] = {}
        self._invoices_map: Dict[str, Dict[str, Any]] = {}
        self.initialize_store()

    def initialize_store(self) -> None:
        """Initialize or reload store with synthetic dataset and train ML models."""
        data_path = os.path.join(os.path.dirname(__file__), "synthetic_dataset.json")
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                self._dataset = json.load(f)
        else:
            self._dataset = generate_synthetic_dataset()

        self._buyers_map = {b["id"]: b for b in self._dataset.get("buyers", [])}
        self._invoices_map = {inv["id"]: inv for inv in self._dataset.get("invoices", [])}
        
        # Train ML Pipeline on historical payment dataset
        self.train_ml_models()
        self.recompute_scores()

    def train_ml_models(self) -> None:
        """Train scikit-learn models over historical paid transactions."""
        all_invoices = list(self._invoices_map.values())
        training_rows = prepare_training_dataset(all_invoices, self._buyers_map)
        ml_pipeline.fit(training_rows)

    def get_merchant(self) -> Dict[str, Any]:
        """Fetch merchant information."""
        return self._dataset.get("merchant", {})

    def get_buyers(self) -> List[Dict[str, Any]]:
        """Fetch all buyer profiles."""
        return list(self._buyers_map.values())

    def get_open_invoices(self) -> List[Dict[str, Any]]:
        """Fetch all open or overdue invoices that are not resolved."""
        return [
            inv for inv in self._invoices_map.values()
            if inv.get("status") != STATUS_PAID and not inv.get("isResolved", False)
        ]

    def get_invoice_by_id(self, inv_id: str) -> Optional[Dict[str, Any]]:
        """Get specific invoice by ID."""
        return self._invoices_map.get(inv_id)

    def resolve_invoice(self, inv_id: str, notes: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """Mark invoice as resolved / paid and retrain ML model."""
        inv = self._invoices_map.get(inv_id)
        if not inv:
            return None
        inv["isResolved"] = True
        inv["status"] = STATUS_PAID
        inv["resolutionNotes"] = notes
        
        # Feedback loop: retrain ML model with newly resolved payment
        self.train_ml_models()
        self.recompute_scores()
        return inv

    def recompute_scores(self) -> None:
        """Recompute risk scores and priority rankings using trained ML pipeline."""
        open_invoices = self.get_open_invoices()
        total_open = sum(float(inv["amount"]) for inv in open_invoices)

        for inv in open_invoices:
            buyer = self._buyers_map.get(inv["buyerId"], {})
            feats = extract_features_for_invoice(inv, buyer, total_open)
            
            # Predict using trained ML RandomForest & GradientBoosting models
            prob, exp_days, contributions = ml_pipeline.predict(feats)
            risk_score = round(prob * 100.0, 1)
            priority = compute_priority_score(inv["amount"], risk_score, inv.get("daysOverdue", 0))
            action, action_details = assign_recommended_action(risk_score, inv.get("daysOverdue", 0))
            reasons = generate_feature_explanations(feats, risk_score, contributions)

            inv["riskScore"] = risk_score
            inv["expectedDaysLate"] = exp_days
            inv["priorityScore"] = priority
            inv["recommendedAction"] = action
            inv["actionDetails"] = action_details
            inv["reasons"] = reasons

    def calculate_summary_metrics(self) -> Dict[str, Any]:
        """Compute aggregated portfolio financial metrics."""
        open_invoices = self.get_open_invoices()
        total_rec = sum(float(inv["amount"]) for inv in open_invoices)
        high_risk_amt = sum(float(inv["amount"]) for inv in open_invoices if inv.get("riskScore", 0) >= HIGH_RISK_THRESHOLD)
        med_risk_amt = sum(float(inv["amount"]) for inv in open_invoices if MEDIUM_RISK_THRESHOLD <= inv.get("riskScore", 0) < HIGH_RISK_THRESHOLD)
        low_risk_amt = sum(float(inv["amount"]) for inv in open_invoices if inv.get("riskScore", 0) < MEDIUM_RISK_THRESHOLD)
        high_count = sum(1 for inv in open_invoices if inv.get("riskScore", 0) >= HIGH_RISK_THRESHOLD)

        avg_dso = 42.5
        health_score = max(20.0, min(95.0, 100.0 - (high_risk_amt / max(total_rec, 1.0) * 65.0)))

        return {
            "totalReceivables": round(total_rec, 2),
            "highRiskAmount": round(high_risk_amt, 2),
            "mediumRiskAmount": round(med_risk_amt, 2),
            "lowRiskAmount": round(low_risk_amt, 2),
            "openInvoicesCount": len(open_invoices),
            "highRiskInvoicesCount": high_count,
            "averageDSO": avg_dso,
            "projectedRecoverableLift": round(high_risk_amt * 0.22, 2),
            "receivablesHealthScore": round(health_score, 1)
        }


# Global Singleton Store
store = LedgerStore()
