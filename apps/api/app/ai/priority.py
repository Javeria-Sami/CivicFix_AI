from __future__ import annotations

from datetime import datetime, timezone
from app.ai.schemas import PriorityFactor, PriorityResult

RULESET_VERSION = "v1.0"

CATEGORY_BASE_WEIGHTS: dict[str, int] = {
    "drainage_sewerage": 25,
    "water_leakage": 22,
    "road_damage": 20,
    "damaged_streetlights": 16,
    "garbage_accumulation": 15,
}

SAFETY_KEYWORDS: dict[str, int] = {
    "accident": 15,
    "exposed wire": 15,
    "electrocution": 15,
    "flooding": 12,
    "school": 10,
    "hospital": 10,
    "main road": 10,
    "blocked": 8,
    "open manhole": 15,
    "collapse": 15,
}


def compute_priority_score(
    category_slug: str,
    description: str,
    has_image: bool,
    nearby_duplicate_count: int = 0,
    created_at: datetime | None = None,
    now: datetime | None = None,
) -> PriorityResult:
    """Deterministic 0-100 priority recommendation engine per AI_SYSTEM_SPECIFICATION.md."""
    factors: list[PriorityFactor] = []

    # 1. Category base weight (0-25)
    cat_pts = min(25, CATEGORY_BASE_WEIGHTS.get(category_slug, 15))
    factors.append(PriorityFactor(factor="category_weight", points=cat_pts, reason=f"Category '{category_slug}' base weight"))

    # 2. Safety & obstruction keywords (0-30)
    lower_desc = description.lower()
    safety_pts = 0
    matched_kw: list[str] = []
    for kw, pts in SAFETY_KEYWORDS.items():
        if kw in lower_desc:
            safety_pts += pts
            matched_kw.append(kw)
    safety_pts = min(30, safety_pts)
    if safety_pts > 0:
        factors.append(
            PriorityFactor(
                factor="safety_keywords",
                points=safety_pts,
                reason=f"Safety/impact indicators found: {', '.join(matched_kw)}",
            )
        )

    # 3. Corroboration / nearby duplicate reports (0-20)
    dup_pts = min(20, max(0, nearby_duplicate_count) * 5)
    if dup_pts > 0:
        factors.append(
            PriorityFactor(
                factor="nearby_corroboration",
                points=dup_pts,
                reason=f"{nearby_duplicate_count} nearby similar report(s) detected",
            )
        )

    # 4. Visual evidence attached (0-10)
    img_pts = 10 if has_image else 0
    if img_pts > 0:
        factors.append(PriorityFactor(factor="visual_evidence", points=img_pts, reason="Supporting photograph attached"))

    # 5. Time-unresolved boost (0-15)
    ref_now = now or datetime.now(timezone.utc)
    age_pts = 0
    if created_at is not None:
        ca = created_at if created_at.tzinfo else created_at.replace(tzinfo=timezone.utc)
        hours = (ref_now - ca).total_seconds() / 3600.0
        if hours >= 72.0:
            age_pts = 15
        elif hours >= 24.0:
            age_pts = 7
        if age_pts > 0:
            factors.append(PriorityFactor(factor="unresolved_age", points=age_pts, reason=f"Pending for {int(hours)}h"))

    total = max(0, min(100, cat_pts + safety_pts + dup_pts + img_pts + age_pts))
    if total >= 80:
        level = "critical"
    elif total >= 60:
        level = "high"
    elif total >= 30:
        level = "medium"
    else:
        level = "low"

    explanation = f"Deterministic score {total}/100 ({level}) based on " + "; ".join(f.reason for f in factors) + "."
    return PriorityResult(
        priority_score=total,
        priority_level=level,
        contributing_factors=factors,
        explanation=explanation,
        ruleset_version=RULESET_VERSION,
        calculated_at=ref_now,
    )
