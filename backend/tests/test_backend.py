"""Automated unit and integration tests for PayTerms backend."""
import pytest
from PayTerms.backend.data.generator import generate_synthetic_dataset
from PayTerms.backend.ml.features import extract_features_for_invoice, calculate_amount_ratio
from PayTerms.backend.ml.model import (
    calculate_risk_probability,
    predict_expected_days_late,
    compute_priority_score,
    assign_recommended_action
)
from PayTerms.backend.ml.explainer import generate_feature_explanations
from PayTerms.backend.data.store import store


def test_synthetic_data_generation():
    """Verify synthetic dataset produces valid merchants, buyers, and invoices."""
    dataset = generate_synthetic_dataset()
    assert "merchant" in dataset
    assert len(dataset["buyers"]) >= 15
    assert len(dataset["invoices"]) >= 200
    assert dataset["merchant"]["id"] == "MERCH-ANIL-001"


def test_feature_extraction_and_ratio():
    """Test feature extraction handles various input scenarios safely."""
    ratio = calculate_amount_ratio(150000.0, 100000.0)
    assert ratio == 1.5

    sample_inv = {"amount": 200000.0, "termDays": 60, "daysOverdue": 10}
    sample_buyer = {
        "typicalOrderSize": 100000.0,
        "historicalOnTimeRate": 0.45,
        "averageDaysLate": 18.0,
        "tenureMonths": 14,
        "totalInvoicesCount": 24
    }
    feats = extract_features_for_invoice(sample_inv, sample_buyer, 1000000.0)
    assert feats["amount_ratio"] == 2.0
    assert feats["on_time_rate"] == 0.45
    assert feats["days_overdue"] == 10


def test_ml_risk_scoring_and_ranking():
    """Test hazard risk calculation and priority score mechanics."""
    high_risk_feats = {
        "on_time_rate": 0.3,
        "avg_days_late": 25.0,
        "amount_ratio": 2.2,
        "days_overdue": 12.0,
        "tenure_months": 8.0,
        "concentration_risk": 0.20
    }
    prob = calculate_risk_probability(high_risk_feats)
    assert prob > 0.70  # Should be high risk

    risk_score = prob * 100.0
    priority = compute_priority_score(300000.0, risk_score, 12)
    assert priority > 200000.0  # Risk-adjusted recoverable value

    exp_days = predict_expected_days_late(high_risk_feats, prob)
    assert exp_days >= 12.0

    action, _ = assign_recommended_action(risk_score, 12)
    assert "Urgent" in action or "Direct Call" in action


def test_shap_explanations():
    """Test explainability engine outputs top human-readable factors."""
    feats = {
        "on_time_rate": 0.40,
        "avg_days_late": 20.0,
        "amount_ratio": 1.8,
        "days_overdue": 5.0,
        "concentration_risk": 0.15,
        "tenure_months": 30.0
    }
    reasons = generate_feature_explanations(feats, 82.0)
    assert len(reasons) > 0
    assert any(r["isRiskIncreasing"] for r in reasons)


def test_store_and_summary_metrics():
    """Test store recalculates metrics and handles resolution workflow."""
    summary = store.calculate_summary_metrics()
    assert summary["totalReceivables"] > 0
    assert summary["receivablesHealthScore"] >= 0

    open_invs = store.get_open_invoices()
    assert len(open_invs) > 0
    target_id = open_invs[0]["id"]

    resolved = store.resolve_invoice(target_id, notes="Received RTGS payment")
    assert resolved is not None
    assert resolved["isResolved"] is True
    assert resolved["status"] == "PAID"
