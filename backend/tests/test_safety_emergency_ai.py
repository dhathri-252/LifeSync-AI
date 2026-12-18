import unittest
from tests.helpers import get_test_client


class TestSafetyEmergencyAndAI(unittest.TestCase):
    def setUp(self):
        self.client = get_test_client()

    def test_explainable_scam_detector(self):
        phishing = self.client.post(
            "/api/safety/analyze",
            json={
                "check_type": "sms",
                "content": (
                    "URGENT: Your PayPal account is suspended! Verify now with your OTP at "
                    "http://paypal-verify-alert.xyz/login"
                ),
            },
        )
        self.assertEqual(phishing.status_code, 200)
        data = phishing.json()
        self.assertEqual(data["risk_level"], "high")
        self.assertGreaterEqual(data["risk_score"], 60)
        self.assertGreaterEqual(len(data["reasons"]), 3)
        self.assertGreaterEqual(len(data["recommendations"]), 2)

        safe = self.client.post(
            "/api/safety/analyze",
            json={
                "check_type": "sms",
                "content": "Hi Alex, dinner is still on for 7pm at Oak Bistro tonight!",
            },
        )
        self.assertEqual(safe.status_code, 200)
        self.assertEqual(safe.json()["risk_level"], "low")
        self.assertLess(safe.json()["risk_score"], 25)

    def test_emergency_and_search_and_ai_fallback(self):
        contacts = self.client.get("/api/emergency/contacts")
        self.assertEqual(contacts.status_code, 200)
        self.assertTrue(any(c["number"] == "911" for c in contacts.json()))

        first_aid = self.client.get("/api/emergency/first-aid")
        self.assertEqual(first_aid.status_code, 200)
        self.assertGreaterEqual(len(first_aid.json()), 3)

        guides = self.client.get("/api/emergency/guides")
        self.assertEqual(guides.status_code, 200)
        self.assertGreaterEqual(len(guides.json()), 2)

        register = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "AI History User",
                "email": "ai-history@example.com",
                "password": "StrongPassword123",
            },
        )
        headers = {"Authorization": f"Bearer {register.json()['access_token']}"}

        # AI assistant local fallback
        chat = self.client.post(
            "/api/ai/chat",
            headers=headers,
            json={"message": "How do I spot a phishing link?", "session_id": "test-session"},
        )
        self.assertEqual(chat.status_code, 200)
        reply = chat.json()
        self.assertEqual(reply["source"], "local-lifesync-ai")
        self.assertTrue(len(reply["reply"]) > 20)
        self.assertEqual(reply["intent"], "safety")

        hist = self.client.get(
            "/api/ai/history?session_id=test-session",
            headers=headers,
        )
        self.assertEqual(hist.status_code, 200)
        self.assertEqual(len(hist.json()), 2)

        anonymous_history = self.client.get("/api/ai/history?session_id=test-session")
        self.assertEqual(anonymous_history.status_code, 401)

        # Global search and dashboard summary
        search = self.client.get("/api/search?q=Streetlight")
        self.assertEqual(search.status_code, 200)
        self.assertGreaterEqual(search.json()["count"], 1)

        summary = self.client.get("/api/dashboard/summary")
        self.assertEqual(summary.status_code, 200)
        self.assertIn("community_updates", summary.json())
        self.assertIn("emergency_contacts", summary.json())


if __name__ == "__main__":
    unittest.main()
