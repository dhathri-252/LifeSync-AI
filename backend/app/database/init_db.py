from app.core.database import Base, SessionLocal, engine
from app import models  # noqa: F401 - register models with Base
from app.database.seed import seed_database


def init_db() -> None:
    """Create all tables and populate initial seed data if needed."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
