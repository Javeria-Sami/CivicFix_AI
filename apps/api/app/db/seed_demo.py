"""Development-only demo data seeder for Peshawar demonstration readiness.

NEVER run with demo passwords in production.
"""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.models import Complaint, ComplaintCategory, ComplaintStatusHistory, Role, User
from app.db.seed import seed_reference_data
from app.db.types import to_wkt_point
from app.settings import settings

DEMO_COMPLAINTS = [
    ("CFX-DEMO-0001", "road_damage", "Deep pothole near University Road BRT", "Large pothole causing traffic congestion near University Road BRT station.", "University Road, Peshawar", 34.0083, 71.5150, "submitted", "high"),
    ("CFX-DEMO-0002", "garbage_accumulation", "Overflowing waste bin in Saddar", "Uncollected municipal garbage piled up outside Saddar Bazaar entrance.", "Saddar Bazaar, Peshawar", 34.0031, 71.5462, "under_review", "medium"),
    ("CFX-DEMO-0003", "water_leakage", "Burst supply pipe on GT Road", "Clean water leaking continuously from a broken main pipe.", "GT Road, Peshawar", 34.0115, 71.5801, "assigned", "high"),
    ("CFX-DEMO-0004", "drainage_sewerage", "Blocked drain in Hayatabad Phase 3", "Overflowing sewerage drain near Phase 3 chowk causing standing water.", "Hayatabad Phase 3, Peshawar", 33.9912, 71.4480, "in_progress", "critical"),
    ("CFX-DEMO-0005", "damaged_streetlights", "Dark streetlights in Gulbahar", "Four streetlights along the main lane have been non-functional for a week.", "Gulbahar, Peshawar", 34.0175, 71.5642, "resolved", "low"),
    ("CFX-DEMO-0006", "road_damage", "Duplicate test report outside jurisdiction", "Report outside municipal boundary.", "Outside City", 34.1000, 71.7000, "rejected", "low"),
]


def seed_demo_data(db: Session) -> None:
    if settings.app_env.lower() == "production":
        raise RuntimeError("Demo seeding is prohibited in production.")

    seed_reference_data(db)

    cit_role = db.scalar(select(Role).where(Role.slug == "citizen"))
    off_role = db.scalar(select(Role).where(Role.slug == "complaint_officer"))
    fs_role = db.scalar(select(Role).where(Role.slug == "field_staff"))
    assert cit_role and off_role and fs_role

    demo_citizen = db.scalar(select(User).where(User.email == "demo.citizen@civicfix.example"))
    if demo_citizen is None:
        demo_citizen = User(
            role_id=cit_role.id,
            full_name="Demo Citizen (Peshawar)",
            email="demo.citizen@civicfix.example",
            password_hash=hash_password("DemoCitizen123!"),
            is_active=True,
        )
        db.add(demo_citizen)
        db.flush()

    demo_officer = db.scalar(select(User).where(User.email == "demo.officer@civicfix.example"))
    if demo_officer is None:
        demo_officer = User(
            role_id=off_role.id,
            full_name="Demo Complaint Officer",
            email="demo.officer@civicfix.example",
            password_hash=hash_password("DemoOfficer123!"),
            is_active=True,
        )
        db.add(demo_officer)
        db.flush()

    cats = {c.slug: c for c in db.scalars(select(ComplaintCategory)).all()}
    for code, cat_slug, title, desc, addr, lat, lng, st, prio in DEMO_COMPLAINTS:
        if db.scalar(select(Complaint.id).where(Complaint.tracking_code == code)) is not None:
            continue
        comp = Complaint(
            tracking_code=code,
            reporter_id=demo_citizen.id,
            category_id=cats[cat_slug].id,
            title=title,
            description=desc,
            address_text=addr,
            latitude=lat,
            longitude=lng,
            location_geog=to_wkt_point(lat, lng),
            status=st,
            priority=prio,
            ai_status="unavailable",
        )
        db.add(comp)
        db.flush()
        db.add(
            ComplaintStatusHistory(
                complaint_id=comp.id,
                previous_status=None,
                new_status=st,
                changed_by=demo_officer.id if st != "submitted" else demo_citizen.id,
                note="Demo dataset record.",
            )
        )
    db.commit()
