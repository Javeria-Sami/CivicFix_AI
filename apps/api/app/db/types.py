from __future__ import annotations

from sqlalchemy import TEXT, TypeDecorator
from geoalchemy2 import Geography


class GeographyPoint(TypeDecorator):
    """PostGIS Geography(Point, 4326) on PostgreSQL; WKT TEXT on SQLite for unit tests."""

    impl = TEXT
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(Geography(geometry_type="POINT", srid=4326))
        return dialect.type_descriptor(TEXT())

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if isinstance(value, tuple) and len(value) == 2:
            lat, lng = value
            return f"SRID=4326;POINT({lng} {lat})"
        return str(value)


def to_wkt_point(latitude: float, longitude: float) -> str:
    """Format (lat, lng) into PostGIS WKT POINT(lng lat) with SRID 4326."""
    return f"SRID=4326;POINT({longitude} {latitude})"
