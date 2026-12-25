from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.ai.embeddings import cosine_similarity
from app.db.models import AIAnalysis, Complaint, DuplicateMatch
from app.settings import settings

RELATED_CATEGORY_PAIRS = {
    frozenset({"water_leakage", "drainage_sewerage"}),
}


def haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Great-circle distance in meters (used for SQLite unit tests; PostGIS ST_Distance is used in Postgres)."""
    r = 6_371_000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _find_nearby_candidates(
    db: Session,
    complaint: Complaint,
    radius_meters: int,
    lookback_days: int = 30,
) -> list[tuple[Complaint, float]]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=lookback_days)
    dialect = db.bind.dialect.name if db.bind is not None else "sqlite"

    if dialect == "postgresql":
        point_wkt = f"SRID=4326;POINT({complaint.longitude} {complaint.latitude})"
        geog_param = func.ST_GeogFromText(point_wkt)
        dist_expr = func.ST_Distance(Complaint.location_geog, geog_param)
        stmt = (
            select(Complaint, dist_expr.label("distance_m"))
            .where(
                Complaint.id != complaint.id,
                Complaint.deleted_at.is_(None),
                Complaint.status != "rejected",
                Complaint.created_at >= cutoff,
                func.ST_DWithin(Complaint.location_geog, geog_param, radius_meters),
            )
            .order_by(dist_expr.asc())
            .limit(25)
        )
        return [(row[0], float(row[1])) for row in db.execute(stmt).all()]

    # SQLite test fallback (does NOT verify PostGIS spatial index)
    candidates = db.scalars(
        select(Complaint).where(
            Complaint.id != complaint.id,
            Complaint.deleted_at.is_(None),
            Complaint.status != "rejected",
            Complaint.created_at >= cutoff,
        )
    ).all()
    nearby: list[tuple[Complaint, float]] = []
    for cand in candidates:
        dist = haversine_meters(complaint.latitude, complaint.longitude, cand.latitude, cand.longitude)
        if dist <= radius_meters:
            nearby.append((cand, dist))
    nearby.sort(key=lambda item: item[1])
    return nearby[:25]


def detect_and_store_duplicates(
    db: Session,
    complaint: Complaint,
    embedding: list[float] | None,
) -> list[DuplicateMatch]:
    """Detect nearby semantic duplicate candidates and persist pending_review matches (never auto-merge)."""
    if not embedding:
        return []

    radius = settings.ai_duplicate_search_radius_meters
    min_sim = settings.ai_duplicate_similarity_threshold
    nearby = _find_nearby_candidates(db, complaint, radius_meters=radius)
    created_matches: list[DuplicateMatch] = []

    for cand, distance_m in nearby:
        cand_analysis = db.scalar(
            select(AIAnalysis).where(
                AIAnalysis.complaint_id == cand.id,
                AIAnalysis.is_latest.is_(True),
            )
        )
        if cand_analysis is None or not cand_analysis.embedding_vector:
            continue

        sim = cosine_similarity(embedding, cand_analysis.embedding_vector)
        if sim < min_sim:
            continue

        same_cat = complaint.category.slug == cand.category.slug
        related_cat = frozenset({complaint.category.slug, cand.category.slug}) in RELATED_CATEGORY_PAIRS
        if not (same_cat or related_cat):
            continue

        if distance_m <= 75.0 and sim >= 0.82 and same_cat:
            match_level = "strong"
        else:
            match_level = "possible"

        proximity_score = max(0.0, 1.0 - (distance_m / max(1, radius)))
        combined = round((0.65 * sim) + (0.35 * proximity_score), 4)

        existing = db.scalar(
            select(DuplicateMatch).where(
                DuplicateMatch.complaint_id == complaint.id,
                DuplicateMatch.candidate_complaint_id == cand.id,
            )
        )
        if existing is not None:
            existing.distance_meters = round(distance_m, 2)
            existing.text_similarity = round(sim, 4)
            existing.combined_score = combined
            existing.match_level = match_level
            created_matches.append(existing)
        else:
            match = DuplicateMatch(
                complaint_id=complaint.id,
                candidate_complaint_id=cand.id,
                distance_meters=round(distance_m, 2),
                text_similarity=round(sim, 4),
                combined_score=combined,
                match_level=match_level,
                review_status="pending_review",
            )
            db.add(match)
            created_matches.append(match)

    return created_matches
