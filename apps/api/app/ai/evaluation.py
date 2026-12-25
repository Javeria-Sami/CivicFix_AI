from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from typing import Callable


@dataclass
class EvaluationCase:
    case_id: str
    title: str | None
    description: str
    expected_category: str


def evaluate_classification(
    cases: list[EvaluationCase],
    predictor: Callable[[EvaluationCase], tuple[str | None, bool]],
    categories: list[str],
) -> dict:
    """Compute accuracy, per-category precision/recall/F1, confusion matrix, and valid output rate."""
    total = len(cases)
    correct = 0
    valid_outputs = 0
    tp: dict[str, int] = defaultdict(int)
    fp: dict[str, int] = defaultdict(int)
    fn: dict[str, int] = defaultdict(int)
    confusion: dict[str, dict[str, int]] = {c: {c2: 0 for c2 in categories} for c in categories}

    for case in cases:
        pred, is_valid = predictor(case)
        if is_valid and pred in categories:
            valid_outputs += 1
            if case.expected_category in confusion:
                confusion[case.expected_category][pred] += 1
            if pred == case.expected_category:
                correct += 1
                tp[case.expected_category] += 1
            else:
                fp[pred] += 1
                fn[case.expected_category] += 1
        else:
            fn[case.expected_category] += 1

    per_category: dict[str, dict[str, float]] = {}
    for cat in categories:
        prec = tp[cat] / (tp[cat] + fp[cat]) if (tp[cat] + fp[cat]) > 0 else 0.0
        rec = tp[cat] / (tp[cat] + fn[cat]) if (tp[cat] + fn[cat]) > 0 else 0.0
        f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
        per_category[cat] = {
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1": round(f1, 4),
        }

    return {
        "total_cases": total,
        "valid_structured_rate": round(valid_outputs / total, 4) if total else 0.0,
        "accuracy": round(correct / total, 4) if total else 0.0,
        "per_category": per_category,
        "confusion_matrix": confusion,
    }
