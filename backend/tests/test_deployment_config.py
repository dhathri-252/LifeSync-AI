import unittest
from datetime import timedelta
from pydantic import ValidationError

from app.core.config import Settings, normalize_database_url
from app.core.security import create_access_token, decode_access_token
from tests.helpers import get_test_client


class TestDeploymentConfiguration(unittest.TestCase):
    def setUp(self):
        self.client = get_test_client()

    def test_health_endpoint_reports_database_connected(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["database"], "connected")

    def test_database_url_normalization_for_neon_and_sqlite(self):
        neon_url = "postgresql://user:pass@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require"
        self.assertEqual(
            normalize_database_url(neon_url),
            "postgresql+psycopg://user:pass@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require",
        )
        legacy_url = "postgres://user:pass@host/db"
        self.assertEqual(
            normalize_database_url(legacy_url),
            "postgresql+psycopg://user:pass@host/db",
        )
        self.assertEqual(
            normalize_database_url("sqlite:///./lifesync.db"),
            "sqlite:///./lifesync.db",
        )

    def test_production_rejects_weak_or_placeholder_secret_key(self):
        with self.assertRaises(ValidationError):
            Settings(
                ENVIRONMENT="production",
                SECRET_KEY="change-me-to-a-long-random-secret-key-in-production",
                DATABASE_URL="postgresql://user:pass@host/db?sslmode=require",
                CORS_ORIGINS="https://lifesync-ai.onrender.com",
            )

        with self.assertRaises(ValidationError):
            Settings(
                ENVIRONMENT="production",
                SECRET_KEY="too-short",
                DATABASE_URL="postgresql://user:pass@host/db?sslmode=require",
                CORS_ORIGINS="https://lifesync-ai.onrender.com",
            )

        prod_settings = Settings(
            ENVIRONMENT="production",
            SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
            DATABASE_URL="postgresql://user:pass@host/db?sslmode=require",
            CORS_ORIGINS="https://lifesync-ai.onrender.com/, https://localhost",
        )
        self.assertEqual(
            prod_settings.cors_origins_list,
            ["https://lifesync-ai.onrender.com", "https://localhost"],
        )

    def test_production_rejects_debug_sqlite_and_insecure_cors(self):
        with self.assertRaises(ValidationError):
            Settings(
                ENVIRONMENT="production",
                DEBUG=True,
                SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
                DATABASE_URL="postgresql://user:pass@host/db?sslmode=require",
                CORS_ORIGINS="https://lifesync-ai.onrender.com",
            )

        with self.assertRaises(ValidationError):
            Settings(
                ENVIRONMENT="production",
                SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
                DATABASE_URL="sqlite:///./lifesync.db",
                CORS_ORIGINS="https://lifesync-ai.onrender.com",
            )

        with self.assertRaises(ValidationError):
            Settings(
                ENVIRONMENT="production",
                SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
                DATABASE_URL="postgresql://user:pass@host/db?sslmode=require",
                CORS_ORIGINS="http://localhost:5173",
            )

    def test_jwt_expiration_is_enforced(self):
        expired = create_access_token(
            subject="123",
            expires_delta=timedelta(seconds=-1),
        )
        self.assertIsNone(decode_access_token(expired))

        valid = create_access_token(subject="123")
        self.assertEqual(decode_access_token(valid)["sub"], "123")


if __name__ == "__main__":
    unittest.main()
