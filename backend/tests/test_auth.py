import unittest
from tests.helpers import get_test_client


class TestAuthAndProfile(unittest.TestCase):
    def setUp(self):
        self.client = get_test_client()

    def test_register_login_profile_and_saved_resources(self):
        reg = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Maya Lin",
                "email": "maya@example.com",
                "password": "StrongPassword123",
            },
        )
        self.assertEqual(reg.status_code, 201)
        data = reg.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["user"]["email"], "maya@example.com")
        self.assertFalse(data["user"]["is_guest"])

        # Duplicate email rejected
        dup = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Maya Lin",
                "email": "maya@example.com",
                "password": "StrongPassword123",
            },
        )
        self.assertEqual(dup.status_code, 409)

        # Login succeeds
        login = self.client.post(
            "/api/auth/login",
            json={"email": "maya@example.com", "password": "StrongPassword123"},
        )
        self.assertEqual(login.status_code, 200)
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Wrong password rejected
        bad = self.client.post(
            "/api/auth/login",
            json={"email": "maya@example.com", "password": "WrongPassword"},
        )
        self.assertEqual(bad.status_code, 401)

        # Profile update persists
        upd = self.client.put(
            "/api/users/profile",
            headers=headers,
            json={
                "location": "Westside",
                "emergency_contact_name": "Sam Lin",
                "emergency_contact_phone": "555-0188",
                "accessibility_high_contrast": True,
                "accessibility_large_text": True,
            },
        )
        self.assertEqual(upd.status_code, 200)
        me = self.client.get("/api/auth/me", headers=headers)
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["profile"]["location"], "Westside")
        self.assertTrue(me.json()["profile"]["accessibility_high_contrast"])

        # Saved resource bookmark lifecycle
        saved = self.client.post(
            "/api/users/saved",
            headers=headers,
            json={
                "module": "health",
                "resource_id": "health-hydration",
                "title": "Daily Hydration",
                "summary": "Drink water regularly",
            },
        )
        self.assertEqual(saved.status_code, 201)
        saved_id = saved.json()["id"]

        listed = self.client.get("/api/users/saved", headers=headers)
        self.assertEqual(len(listed.json()), 1)

        removed = self.client.delete(f"/api/users/saved/{saved_id}", headers=headers)
        self.assertEqual(removed.status_code, 204)

    def test_guest_access_and_notifications(self):
        guest = self.client.post("/api/auth/guest", json={"display_name": "Visitor One"})
        self.assertEqual(guest.status_code, 200)
        body = guest.json()
        self.assertTrue(body["user"]["is_guest"])
        headers = {"Authorization": f"Bearer {body['access_token']}"}

        # Notifications endpoint works for authenticated user (demo user)
        demo_login = self.client.post(
            "/api/auth/login",
            json={"email": "demo@lifesync.ai", "password": "LifeSyncDemo123!"},
        )
        self.assertEqual(demo_login.status_code, 200)
        demo_headers = {"Authorization": f"Bearer {demo_login.json()['access_token']}"}
        notifs = self.client.get("/api/notifications/", headers=demo_headers)
        self.assertEqual(notifs.status_code, 200)
        self.assertGreaterEqual(len(notifs.json()), 1)

        mark_all = self.client.post("/api/notifications/read-all", headers=demo_headers)
        self.assertEqual(mark_all.status_code, 200)

        # Guest activity endpoint works
        act = self.client.get("/api/users/activity", headers=headers)
        self.assertEqual(act.status_code, 200)

    def test_private_saved_resources_are_isolated_between_users(self):
        first = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "First User",
                "email": "first@example.com",
                "password": "StrongPassword123",
            },
        )
        second = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Second User",
                "email": "second@example.com",
                "password": "StrongPassword123",
            },
        )
        first_headers = {"Authorization": f"Bearer {first.json()['access_token']}"}
        second_headers = {"Authorization": f"Bearer {second.json()['access_token']}"}

        created = self.client.post(
            "/api/users/saved",
            headers=first_headers,
            json={
                "module": "health",
                "resource_id": "private-health-guide",
                "title": "Private Health Guide",
                "summary": "Only the first account should see this.",
            },
        )
        self.assertEqual(created.status_code, 201)

        second_list = self.client.get("/api/users/saved", headers=second_headers)
        self.assertEqual(second_list.status_code, 200)
        self.assertEqual(second_list.json(), [])

        forbidden_delete = self.client.delete(
            f"/api/users/saved/{created.json()['id']}",
            headers=second_headers,
        )
        self.assertEqual(forbidden_delete.status_code, 404)

    def test_registration_rejects_passwords_over_bcrypt_limit(self):
        response = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Long Password User",
                "email": "long-password@example.com",
                "password": "A" * 73,
            },
        )
        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
