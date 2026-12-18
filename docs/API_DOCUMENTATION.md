# LifeSync AI — API Documentation

Base URL (local development): `http://localhost:8000`
Interactive OpenAPI docs: `http://localhost:8000/docs`

## System & Search

- `GET /health` — Service liveness check.
- `GET /api/dashboard/summary` — Live community updates, stats, safety tips, and emergency contacts preview.
- `GET /api/search?q=<query>` — Unified search across Health, Education, Community complaints, Safety, and Emergency.

## Authentication & Users (`/api/auth`, `/api/users`)

- `POST /api/auth/register` — Register user (`full_name`, `email`, `password`) and return JWT.
- `POST /api/auth/login` — Authenticate registered user and return JWT.
- `POST /api/auth/guest` — Create a temporary guest session token.
- `GET /api/auth/me` — Fetch current authenticated user & profile (Bearer token required).
- `GET /api/users/profile` / `PUT /api/users/profile` — Read or update personal, emergency contact, accessibility, and privacy settings.
- `GET /api/users/saved` / `POST /api/users/saved` / `DELETE /api/users/saved/{id}` — Manage bookmarked guides.
- `GET /api/users/activity` — Module activity counts for the signed-in user.

## Health (`/api/health`)

- `GET /api/health/resources?category=...` — Curated health and wellness guides.
- `GET /api/health/directory?q=...` — Searchable healthcare clinic & helpline directory.
- `POST /api/health/symptom-guide` — Non-diagnostic symptom guidance and red-flag evaluation.
- `GET /api/health/checkins` / `POST /api/health/checkins` — Personal mood, sleep, and hydration logs.

## Education (`/api/education`)

- `GET /api/education/resources?subject=...&q=...` — Learning guides filtered by subject or keyword.
- `GET /api/education/study-tips` — Evidence-based study strategies.
- `GET /api/education/plan` / `POST /api/education/plan` / `PATCH /api/education/plan/{id}` / `DELETE /api/education/plan/{id}` — Personal study planner CRUD.

## Community (`/api/community`)

- `GET /api/community/stats` — Aggregate issue counts by status and category.
- `GET /api/community/complaints?category=...&status=...&q=...` — Filterable civic complaints list.
- `POST /api/community/complaints` — Submit a civic issue and receive a `LS-2026-XXXX` tracking code.
- `GET /api/community/complaints/track/{tracking_code}` — Lookup issue details and status timeline.
- `PATCH /api/community/complaints/{id}/status` — Append a status update note.
- `POST /api/community/complaints/{id}/upvote` — Upvote a civic issue.

## Safety & Emergency (`/api/safety`, `/api/emergency`)

- `POST /api/safety/analyze` — Explainable scam analysis (`check_type`: `sms` | `email` | `link`, `content`, optional `sender`).
- `GET /api/safety/history` — Authenticated user's recent scam check logs.
- `GET /api/safety/tips` — Digital safety best practices.
- `GET /api/emergency/contacts` / `GET /api/emergency/first-aid` / `GET /api/emergency/guides` — Emergency numbers, first-aid steps, and disaster checklists.

## AI Assistant & Notifications (`/api/ai`, `/api/notifications`)

- `GET /api/ai/prompts` — Starter prompts.
- `POST /api/ai/chat` — Send message (`message`, `session_id`) to AI assistant with automatic free local fallback.
- `GET /api/ai/history?session_id=...` / `DELETE /api/ai/history?session_id=...` — Retrieve or clear chat history.
- `GET /api/notifications/` / `PATCH /api/notifications/{id}/read` / `POST /api/notifications/read-all` — In-app notifications.
