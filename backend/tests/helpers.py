import atexit
import os
import tempfile
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Configure isolated test environment before importing app modules
_TEST_DB_FILE = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_TEST_DB_FILE.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_FILE.name}"
os.environ["SECRET_KEY"] = "test-secret-key-for-lifesync-ci-suite"
os.environ["OPENAI_API_KEY"] = ""

from app.core.database import Base, get_db  # noqa: E402
from app.database.seed import seed_database  # noqa: E402
from app.main import app  # noqa: E402

_engine = create_engine(
    os.environ["DATABASE_URL"],
    connect_args={"check_same_thread": False},
)
_TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)


def _cleanup_test_db():
    _engine.dispose()
    if os.path.exists(_TEST_DB_FILE.name):
        os.remove(_TEST_DB_FILE.name)


atexit.register(_cleanup_test_db)


def override_get_db():
    db = _TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


def reset_test_db():
    Base.metadata.drop_all(bind=_engine)
    Base.metadata.create_all(bind=_engine)
    db = _TestingSessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


def get_test_client() -> TestClient:
    reset_test_db()
    return TestClient(app)
