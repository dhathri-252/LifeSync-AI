import unittest
from tests.helpers import get_test_client


class TestCommunity(unittest.TestCase):
    def setUp(self):
        self.client = get_test_client()

    def test_create_track_upvote_and_update_complaint(self):
        # Seeded complaints exist
        listed = self.client.get("/api/community/complaints")
        self.assertEqual(listed.status_code, 200)
        self.assertGreaterEqual(len(listed.json()), 3)

        # Create a new civic complaint
        created = self.client.post(
            "/api/community/complaints",
            json={
                "title": "Broken sidewalk near Lincoln Elementary",
                "description": "Large cracked pavement slab creating a tripping hazard for students.",
                "category": "Infrastructure",
                "location": "120 Lincoln Ave",
                "priority": "high",
                "reporter_name": "Dana Park",
            },
        )
        self.assertEqual(created.status_code, 201)
        complaint = created.json()
        code = complaint["tracking_code"]
        self.assertTrue(code.startswith("LS-2026-"))
        self.assertEqual(complaint["status"], "open")

        # Track by code
        tracked = self.client.get(f"/api/community/complaints/track/{code}")
        self.assertEqual(tracked.status_code, 200)
        self.assertEqual(tracked.json()["title"], complaint["title"])

        # Upvote
        upvoted = self.client.post(f"/api/community/complaints/{complaint['id']}/upvote")
        self.assertEqual(upvoted.status_code, 200)
        self.assertEqual(upvoted.json()["upvotes"], 2)

        # A regular member cannot change public complaint status.
        member = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Regular Member",
                "email": "member@example.com",
                "password": "StrongPassword123",
            },
        )
        member_headers = {"Authorization": f"Bearer {member.json()['access_token']}"}
        forbidden = self.client.patch(
            f"/api/community/complaints/{complaint['id']}/status",
            headers=member_headers,
            json={"status": "in_progress", "note": "Unauthorized status change."},
        )
        self.assertEqual(forbidden.status_code, 403)

        # An administrator can update status.
        demo_login = self.client.post(
            "/api/auth/login",
            json={"email": "demo@lifesync.ai", "password": "LifeSyncDemo123!"},
        )
        admin_headers = {"Authorization": f"Bearer {demo_login.json()['access_token']}"}
        updated = self.client.patch(
            f"/api/community/complaints/{complaint['id']}/status",
            headers=admin_headers,
            json={"status": "in_progress", "note": "Repair crew assigned for Tuesday."},
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["status"], "in_progress")
        self.assertEqual(len(updated.json()["updates"]), 2)

        # Stats endpoint reflects new complaint
        stats = self.client.get("/api/community/stats")
        self.assertEqual(stats.status_code, 200)
        self.assertGreaterEqual(stats.json()["total"], 4)


if __name__ == "__main__":
    unittest.main()
