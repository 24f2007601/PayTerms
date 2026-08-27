"""Automated unit and integration tests for PayTerms ML pipeline and backend."""
import pytest

try:
    from backend.data.generator import generate_synthetic_dataset
    from backend.ml.features import extract_features_for_invoice, calculate_amount_ratio, prepare_training_dataset
    from backend.ml.model import (
        ml_pipeline,
        compute_priority_score,
        assign_recommended_action
    )
    from backend.ml.explainer import generate_feature_explanations
    from backend.data.store import store
except ImportError:
    try:
        from data.generator import generate_synthetic_dataset
        from ml.features import extract_features_for_invoice, calculate_amount_ratio, prepare_training_dataset
        from ml.model import (
            ml_pipeline,
            compute_priority_score,
            assign_recommended_action
        )
        from ml.explainer import generate_feature_explanations
        from data.store import store
    except ImportError:
        from PayTerms.backend.data.generator import generate_synthetic_dataset
        from PayTerms.backend.ml.features import extract_features_for_invoice, calculate_amount_ratio, prepare_training_dataset
        from PayTerms.backend.ml.model import (
            ml_pipeline,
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


def test_scikit_learn_ml_pipeline():
    """Test training and inference of RandomForest & GradientBoosting models."""
    dataset = generate_synthetic_dataset()
    buyers_map = {b["id"]: b for b in dataset["buyers"]}
    training_rows = prepare_training_dataset(dataset["invoices"], buyers_map)
    assert len(training_rows) > 10

    # Train ML pipeline
    ml_pipeline.fit(training_rows)
    assert ml_pipeline.is_fitted is True

    high_risk_feats = {
        "on_time_rate": 0.3,
        "avg_days_late": 25.0,
        "amount_ratio": 2.2,
        "days_overdue": 12.0,
        "tenure_months": 8.0,
        "concentration_risk": 0.20
    }
    prob, exp_days, contributions = ml_pipeline.predict(high_risk_feats)
    assert 0.0 <= prob <= 1.0
    assert exp_days >= 12.0

    risk_score = prob * 100.0
    priority = compute_priority_score(300000.0, risk_score, 12)
    assert priority > 0.0

    action, _ = assign_recommended_action(risk_score, 12)
    assert len(action) > 0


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
    contributions = {"on_time_rate": 24.5, "avg_days_late": 18.2}
    reasons = generate_feature_explanations(feats, 82.0, contributions)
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
