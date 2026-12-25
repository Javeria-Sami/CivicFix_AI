from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.models import ComplaintCategory, Role

DEFAULT_ROLES = [
    ("citizen", "Citizen", "Report community issues and track own complaints."),
    ("field_staff", "Field Staff", "View assigned complaints, update work progress, and upload resolution evidence."),
    ("complaint_officer", "Complaint Officer", "Review complaints, verify AI outputs, assign field staff, and manage status."),
    ("authority_admin", "Authority Administrator", "Manage staff accounts, categories, and oversee operations."),
]

INITIAL_CATEGORIES = [
    ("road_damage", "Road Damage and Potholes", "Potholes, cracked asphalt, damaged speed breakers, and road hazards.", 20),
    ("garbage_accumulation", "Garbage Accumulation", "Uncollected waste, overflowing bins, and illegal dumping.", 15),
    ("water_leakage", "Water Leakage", "Broken water mains, leaking supply pipes, and wasted clean water.", 20),
    ("drainage_sewerage", "Drainage and Sewerage Problems", "Blocked drains, overflowing sewers, and standing wastewater.", 22),
    ("damaged_streetlights", "Damaged Streetlights", "Non-working, flickering, or damaged public street lighting.", 15),
]


def seed_reference_data(db: Session) -> None:
    """Idempotently seed the 4 approved roles and 5 initial complaint categories."""
    existing_roles = {r.slug for r in db.scalars(select(Role)).all()}
    for slug, name, desc in DEFAULT_ROLES:
        if slug not in existing_roles:
            db.add(Role(slug=slug, name=name, description=desc))

    existing_cats = {c.slug for c in db.scalars(select(ComplaintCategory)).all()}
    for slug, name, desc, weight in INITIAL_CATEGORIES:
        if slug not in existing_cats:
            db.add(
                ComplaintCategory(
                    slug=slug,
                    name=name,
                    description=desc,
                    default_priority_weight=weight,
                    is_active=True,
                )
            )
    db.commit()
