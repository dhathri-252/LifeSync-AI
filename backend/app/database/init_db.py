import logging

from sqlalchemy.exc import IntegrityError

from app.core.database import Base, SessionLocal, engine
from app.core.config import settings
from app import models  # noqa: F401 - register models with Base
from app.database.seed import seed_database

logger = logging.getLogger(__name__)


def init_db() -> None:
    """Create all tables and populate initial seed data idempotently."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db, seed_demo_user=settings.ENVIRONMENT.strip().lower() != "production")
    except IntegrityError:
        # Safe fallback if concurrent startup workers race on initial seed
        logger.warning("Database seed raced with another startup worker; rolling back.")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
    print("Database schema initialized successfully.")
