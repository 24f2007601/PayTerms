"""Synthetic SME Ledger and Transaction Generator for PayTerms."""
import json
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any

try:
    from backend.core.constants import (
        STATUS_OPEN, STATUS_PAID, STATUS_OVERDUE,
        TIER_HIGH_RELIABILITY, TIER_MEDIUM_RELIABILITY, TIER_LOW_RELIABILITY,
        TERM_30_DAYS, TERM_60_DAYS, TERM_90_DAYS
    )
except ImportError:
    try:
        from core.constants import (
            STATUS_OPEN, STATUS_PAID, STATUS_OVERDUE,
            TIER_HIGH_RELIABILITY, TIER_MEDIUM_RELIABILITY, TIER_LOW_RELIABILITY,
            TERM_30_DAYS, TERM_60_DAYS, TERM_90_DAYS
        )
    except ImportError:
        from PayTerms.backend.core.constants import (
            STATUS_OPEN, STATUS_PAID, STATUS_OVERDUE,
            TIER_HIGH_RELIABILITY, TIER_MEDIUM_RELIABILITY, TIER_LOW_RELIABILITY,
            TERM_30_DAYS, TERM_60_DAYS, TERM_90_DAYS
        )

BUYER_NAMES = [
    "Vardhman Textiles & Garments", "Surat Fashion Hub", "Ludhiana Knitwear Dist.",
    "Apex Retail Enterprises", "Krishna Hosiery Traders", "Shree Ram Collections",
    "Metro Garment Galleria", "Balaji Wholesale Mart", "Heritage Apparels",
    "Sai Krupa Cloth Store", "Modern Garments Jaipur", "Riddhi Siddhi Hosiery",
    "Pioneer Wholesale Hub", "Royal Silk & Cotton Co.", "Golden Threads Wholesale",
    "Vikas Garment Agency", "Navkar Fashion Dist.", "Prime Fabric Traders",
    "Shanti Lifestyle Mart", "Kailash Hosiery Depot"
]

BUYER_CATEGORIES = [
    "Regional Wholesaler", "Retail Chain", "Garment Distributor", "Apparel Boutique"
]


def create_buyer_profiles() -> List[Dict[str, Any]]:
    """Create realistic buyer profiles with payment behavioral metrics."""
    random.seed(42)
    profiles: List[Dict[str, Any]] = []

    for idx, name in enumerate(BUYER_NAMES):
        tier_seed = random.random()
        if tier_seed > 0.65:
            tier = TIER_HIGH_RELIABILITY
            on_time_rate = round(random.uniform(0.85, 0.98), 2)
            avg_late = round(random.uniform(1.0, 5.0), 1)
        elif tier_seed > 0.30:
            tier = TIER_MEDIUM_RELIABILITY
            on_time_rate = round(random.uniform(0.55, 0.84), 2)
            avg_late = round(random.uniform(7.0, 18.0), 1)
        else:
            tier = TIER_LOW_RELIABILITY
            on_time_rate = round(random.uniform(0.20, 0.54), 2)
            avg_late = round(random.uniform(20.0, 48.0), 1)

        profile = {
            "id": f"BUYER-{idx+101}",
            "name": name,
            "category": random.choice(BUYER_CATEGORIES),
            "tenureMonths": random.randint(6, 60),
            "historicalOnTimeRate": on_time_rate,
            "averageDaysLate": avg_late,
            "totalInvoicesCount": random.randint(12, 120),
            "lifetimeValue": round(random.uniform(500000.0, 6500000.0), 2),
            "reliabilityTier": tier,
            "typicalOrderSize": round(random.uniform(60000.0, 450000.0), 2)
        }
        profiles.append(profile)
    return profiles


def generate_single_invoice(
    inv_id: int,
    buyer: Dict[str, Any],
    base_date: datetime,
    is_open: bool
) -> Dict[str, Any]:
    """Generate a single realistic invoice for a buyer."""
    term = random.choice([TERM_30_DAYS, TERM_60_DAYS, TERM_90_DAYS])
    issue_offset = random.randint(5, 90)
    issue_date = base_date - timedelta(days=issue_offset)
    due_date = issue_date + timedelta(days=term)

    # Order size fluctuation
    amount_multiplier = random.uniform(0.7, 2.4)
    amount = round(buyer["typicalOrderSize"] * amount_multiplier, -2)

    days_diff = (base_date - due_date).days

    if is_open:
        status = STATUS_OVERDUE if days_diff > 0 else STATUS_OPEN
        days_overdue = max(0, days_diff)
        actual_paid_date = None
        delay_days = None
    else:
        status = STATUS_PAID
        days_overdue = 0
        will_be_late = random.random() > buyer["historicalOnTimeRate"]
        delay_days = round(random.uniform(1.0, buyer["averageDaysLate"] * 1.5)) if will_be_late else 0
        paid_dt = due_date + timedelta(days=delay_days)
        actual_paid_date = paid_dt.strftime("%Y-%m-%d")

    return {
        "id": f"INV-{inv_id:04d}",
        "invoiceNumber": f"PT-2026-{inv_id:04d}",
        "buyerId": buyer["id"],
        "buyerName": buyer["name"],
        "amount": amount,
        "issuedDate": issue_date.strftime("%Y-%m-%d"),
        "dueDate": due_date.strftime("%Y-%m-%d"),
        "termDays": term,
        "status": status,
        "daysOverdue": days_overdue,
        "actualPaidDate": actual_paid_date,
        "paymentDelayDays": delay_days,
        "isResolved": False
    }


def generate_synthetic_dataset() -> Dict[str, Any]:
    """Generate complete ledger with historical and open invoices."""
    random.seed(101)
    base_date = datetime(2026, 8, 22)
    buyers = create_buyer_profiles()
    invoices: List[Dict[str, Any]] = []

    inv_counter = 1001

    # Generate historical paid invoices for training ML models
    for buyer in buyers:
        num_past = random.randint(15, 30)
        for _ in range(num_past):
            invoices.append(generate_single_invoice(inv_counter, buyer, base_date, is_open=False))
            inv_counter += 1

    # Generate active open/overdue invoices for live recovery dashboard
    for buyer in buyers:
        num_open = random.randint(1, 4)
        for _ in range(num_open):
            invoices.append(generate_single_invoice(inv_counter, buyer, base_date, is_open=True))
            inv_counter += 1

    return {
        "merchant": {
            "id": "MERCH-ANIL-001",
            "name": "Anil Wholesale Hosiery & Garments Ltd.",
            "annualTurnover": 52000000.0,
            "currency": "INR"
        },
        "buyers": buyers,
        "invoices": invoices
    }


def save_synthetic_data_to_disk(file_path: str) -> None:
    """Save generated dataset to JSON file."""
    data = generate_synthetic_dataset()
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


if __name__ == "__main__":
    import os
    target = os.path.join(os.path.dirname(__file__), "synthetic_dataset.json")
    save_synthetic_data_to_disk(target)
    print(f"Dataset generated at {target}")
