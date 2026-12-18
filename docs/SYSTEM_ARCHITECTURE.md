# LifeSync AI — System Architecture

## High-Level Stack

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Lucide icons, Vitest + React Testing Library.
- **Backend (`backend/`)**: Python 3.11+, FastAPI, SQLAlchemy 2 ORM, SQLite (configurable via `DATABASE_URL`), Pydantic v2 & pydantic-settings, `python-jose` JWT authentication, `bcrypt` password hashing, `scikit-learn` TF-IDF local AI engine.

## Backend Layering

1. **`app/core/`**: Configuration (`config.py`), password hashing and JWT token creation/verification (`security.py`), SQLAlchemy engine/session (`database.py`).
2. **`app/models/`**: Persistent SQLite tables:
   - `users` (`User`) & `user_profiles` (`UserProfile`)
   - `complaints` (`Complaint`) & `complaint_updates` (`ComplaintUpdate`)
   - `wellness_checkins` (`WellnessCheckIn`)
   - `study_tasks` (`StudyTask`)
   - `scam_check_logs` (`ScamCheckLog`)
   - `saved_resources` (`SavedResource`)
   - `notifications` (`Notification`)
   - `ai_chat_messages` (`AIChatMessage`) & `feedback` (`Feedback`)
3. **`app/ai/`**:
   - `scam_detector.py`: Heuristic + URL structure + credential/urgency/brand-impersonation explainable analyzer.
   - `fallback.py`: Local TF-IDF cosine-similarity + intent router over curated LifeSync knowledge base.
   - `assistant.py`: Async assistant dispatcher using optional external LLM when `OPENAI_API_KEY` is configured and falling back automatically to `fallback.py`.
4. **`app/api/endpoints/`**: Modular REST endpoints mounted under `/api`.

## Frontend Layering

- **`src/services/api.ts`**: Typed `fetch` wrapper attaching JWT `Authorization: Bearer` tokens and normalizing FastAPI error payloads.
- **`src/contexts/AuthContext.tsx`**: Manages signed-in, guest, and anonymous state via `/api/auth/*`.
- **`src/contexts/PreferencesContext.tsx`**: Persists dark mode, high-contrast, large-text accessibility classes, and recently visited modules.
- **`src/components/ui/`**: Accessible `Card`, `Button`, `Badge`, and `Alert` primitives.
- **`src/pages/`**: Full feature views connected to live backend APIs.
