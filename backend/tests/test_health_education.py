import unittest
from tests.helpers import get_test_client


class TestHealthAndEducation(unittest.TestCase):
    def setUp(self):
        self.client = get_test_client()

    def test_health_endpoints_and_checkins(self):
        resources = self.client.get("/api/health/resources")
        self.assertEqual(resources.status_code, 200)
        self.assertGreaterEqual(len(resources.json()), 3)

        directory = self.client.get("/api/health/directory?q=Urgent")
        self.assertEqual(directory.status_code, 200)
        self.assertGreaterEqual(len(directory.json()), 1)

        # Red-flag symptom triage escalates properly
        urgent = self.client.post(
            "/api/health/symptom-guide",
            json={"symptoms": "Sudden chest pain and shortness of breath", "duration_days": 1},
        )
        self.assertEqual(urgent.status_code, 200)
        self.assertEqual(urgent.json()["urgency_level"], "urgent_care")

        # Mild self-care triage
        mild = self.client.post(
            "/api/health/symptom-guide",
            json={"symptoms": "Mild tired eyes after screen work", "duration_days": 1},
        )
        self.assertEqual(mild.status_code, 200)
        self.assertEqual(mild.json()["urgency_level"], "self_care")

        # Authenticated wellness check-in persistence
        guest = self.client.post("/api/auth/guest", json={"display_name": "HealthTester"})
        headers = {"Authorization": f"Bearer {guest.json()['access_token']}"}
        checkin = self.client.post(
            "/api/health/checkins",
            headers=headers,
            json={"mood_score": 4, "sleep_hours": 7.5, "water_glasses": 6, "notes": "Felt energetic"},
        )
        self.assertEqual(checkin.status_code, 201)
        checkins = self.client.get("/api/health/checkins", headers=headers)
        self.assertEqual(len(checkins.json()), 1)

    def test_education_resources_and_study_plan(self):
        res = self.client.get("/api/education/resources?subject=Technology")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 1)

        tips = self.client.get("/api/education/study-tips")
        self.assertEqual(tips.status_code, 200)
        self.assertGreaterEqual(len(tips.json()), 3)

        guest = self.client.post("/api/auth/guest", json={"display_name": "Learner"})
        headers = {"Authorization": f"Bearer {guest.json()['access_token']}"}

        created = self.client.post(
            "/api/education/plan",
            headers=headers,
            json={"title": "Review Python dicts", "subject": "Technology", "notes": "25 mins"},
        )
        self.assertEqual(created.status_code, 201)
        task_id = created.json()["id"]

        toggled = self.client.patch(
            f"/api/education/plan/{task_id}",
            headers=headers,
            json={"completed": True},
        )
        self.assertEqual(toggled.status_code, 200)
        self.assertTrue(toggled.json()["completed"])

        deleted = self.client.delete(f"/api/education/plan/{task_id}", headers=headers)
        self.assertEqual(deleted.status_code, 204)

    def test_study_plan_persists_across_login_and_isolates_users(self):
        reg = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Study User",
                "email": "study-user@example.com",
                "password": "StrongPassword123",
            },
        )
        self.assertEqual(reg.status_code, 201)
        headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

        created = self.client.post(
            "/api/education/plan",
            headers=headers,
            json={
                "title": "Complete Python Basics",
                "subject": "Technology",
                "notes": "Variables and loops",
            },
        )
        self.assertEqual(created.status_code, 201)

        # Re-login and verify the task is retrieved for the same account
        login = self.client.post(
            "/api/auth/login",
            json={"email": "study-user@example.com", "password": "StrongPassword123"},
        )
        self.assertEqual(login.status_code, 200)
        relogin_headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

        plan = self.client.get("/api/education/plan", headers=relogin_headers)
        self.assertEqual(plan.status_code, 200)
        titles = [item["title"] for item in plan.json()]
        self.assertIn("Complete Python Basics", titles)

        # Verify another account cannot see the first user's study task
        other = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "Other Study User",
                "email": "other-study@example.com",
                "password": "StrongPassword123",
            },
        )
        other_headers = {"Authorization": f"Bearer {other.json()['access_token']}"}
        other_plan = self.client.get("/api/education/plan", headers=other_headers)
        self.assertEqual(other_plan.status_code, 200)
        self.assertEqual(other_plan.json(), [])


if __name__ == "__main__":
    unittest.main()
