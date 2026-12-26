import os
import ssl
import getpass
from urllib.parse import quote

# Ask for the database password without displaying it.
password = getpass.getpass("Enter your NEW Supabase database password: ")
encoded_password = quote(password, safe="")

# Configure the database connection.
os.environ["DATABASE_URL"] = (
    "postgresql+pg8000://postgres.nganngwialaleezmuvie:"
    f"{encoded_password}@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres"
)

# Enable TLS for pg8000.
import pg8000.dbapi

original_connect = pg8000.dbapi.connect

def secure_connect(*args, **kwargs):
    if kwargs.get("ssl_context") is None:
        kwargs["ssl_context"] = ssl.create_default_context()
    return original_connect(*args, **kwargs)

pg8000.dbapi.connect = secure_connect

try:
    from sqlalchemy import func, inspect, select, text
    from alembic.config import Config
    from alembic import command
    from app.db.session import get_engine, get_session_factory
    from app.db.seed import seed_reference_data
    from app.db.models import Role, ComplaintCategory

    print("\n1. Testing database connection...")
    with get_engine().connect() as connection:
        result = connection.execute(text(
            "SELECT current_database(), current_user, PostGIS_Version()"
        ))
        print("DB CHECK:", result.fetchone())

    print("\n2. Running database migrations...")
    config = Config("alembic.ini")
    command.upgrade(config, "head")
    command.current(config)

    print("\n3. Adding reference data...")
    db = get_session_factory()()
    try:
        seed_reference_data(db)
        

        roles = db.scalar(select(func.count()).select_from(Role))
        categories = db.scalar(
            select(func.count()).select_from(ComplaintCategory)
        )

        print("Roles:", roles)
        print("Categories:", categories)
    finally:
        db.close()

    print("\n4. Checking database tables...")
    tables = sorted(inspect(get_engine()).get_table_names(schema="public"))
    print("Tables:", tables)

    print("\nDATABASE SETUP FINISHED.")

except Exception as error:
    print("\nDATABASE SETUP FAILED:")
    print(type(error).__name__, str(error))
    raise

finally:
    os.environ.pop("DATABASE_URL", None)
    password = None
    encoded_password = None