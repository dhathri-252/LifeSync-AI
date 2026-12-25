# LifeSync AI

**Your Everyday Life, Connected and Simplified.**

A free, full-stack, AI-powered everyday assistance platform helping people navigate health wellness, learning, civic community reporting, explainable scam detection, emergency preparedness, and daily planning.

## Technology Stack

### Frontend
- React 19 + TypeScript
- Vite 8 (dev server & production build)
- Tailwind CSS v4
- React Router v7
- Lucide React (icons)
- Vitest + React Testing Library + jsdom (testing)

### Backend
- Python 3.11+
- FastAPI + Uvicorn
- Pydantic v2 & Pydantic Settings
- SQLAlchemy 2 + SQLite (persistent local database)
- Python-Jose (JWT authentication) & Bcrypt (password hashing)
- Scikit-learn TF-IDF + NLP fallback engine (free local AI assistant & explainable scam detector)
- Pytest / Unittest + FastAPI TestClient (testing)

## Project Structure

```
LifeSync-AI/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   └── ui/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── test/
│   │   ├── types/
│   │   └── utils/
│   └── .env.example
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   │   ├── deps.py
│   │   │   ├── router.py
│   │   │   └── endpoints/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── ai/
│   │   └── database/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   └── USER_GUIDE.md
├── .gitignore
├── .env.example
└── README.md
```

## Setup & Running Locally

### Prerequisites
- Node.js 18+
- Python 3.11+

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://localhost:8000/docs`.
A local-development demo account is seeded only outside production:
- Email: `demo@lifesync.ai`
- Password: `LifeSyncDemo123!`

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

## Testing & Verification

### Backend Tests
```bash
cd backend
pytest -v
```

### Frontend Tests, Lint & Build
```bash
cd frontend
npm test
npm run lint
npm run build
```

## Documentation

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [User Guide](docs/USER_GUIDE.md)
- [Free Public Deployment Guide (Neon + Render)](docs/DEPLOYMENT.md)
- [Privacy Policy](docs/PRIVACY_POLICY.md)
- [Terms of Service](docs/TERMS_OF_SERVICE.md)
- [Health and Emergency Disclaimer](docs/HEALTH_AND_EMERGENCY_DISCLAIMER.md)
- [Accessibility Statement](docs/ACCESSIBILITY.md)
- [Backup and Recovery](docs/BACKUP_AND_RECOVERY.md)
- [Android Release and Signing](docs/ANDROID_RELEASE.md)

## Production Deployment Architecture

This project is deployed using free-tier services:

### Backend Deployment
- **Service:** Render Free Web Service (`lifesync-ai-api`)
- **URL:** https://lifesync-ai-x6j3.onrender.com
- **Runtime:** Python 3
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `PYTHON_VERSION` = `3.12.8`
  - `ENVIRONMENT` = `production`
  - `DEBUG` = `false`
  - `DATABASE_URL` = `postgresql://USER:PASSWORD@ep-your-project.region.aws.neon.tech/neondb?sslmode=require`
  - `SECRET_KEY` = *production value (random 32+ char string)*
  - `CORS_ORIGINS` = `https://lifesync-ai-1-uush.onrender.com,http://localhost:5173,http://127.0.0.1:5173`
  - `ACCESS_TOKEN_EXPIRE_MINUTES` = `1440`
  - `GEMINI_API_KEY` = *optional - preferred external AI when configured*
  - `GEMINI_MODEL` = `gemini-3.5-flash-lite` *(default)*
  - `OPENAI_API_KEY` = *optional - secondary external fallback when configured*

### Frontend Deployment
- **Service:** Render Free Static Site (`lifesync-ai-web`)
- **URL:** https://lifesync-ai-1-uush.onrender.com
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `dist`
- **Route Rewriting:** `/* -> /index.html` (for React Router client-side routes)
- **Environment Variables:**
  - `VITE_API_URL` = `https://lifesync-ai-x6j3.onrender.com` *(production backend URL)*

### Neon Database
- **Neon Project:** `lifesync-ai`
- **Database:** PostgreSQL 16 (Free tier)
- **Connection:** `postgresql://USER:PASSWORD@ep-your-project.region.aws.neon.tech/neondb?sslmode=require`
- **Note:** Connection string details should never be committed to Git.

## Verified Production Features

- **Health Dashboard:** Loads community stats, safety tips, emergency contacts ✅
- **Health Feature:** Check-in system, health tracking ✅
- **Education Feature:** Study plans, educational resources ✅
- **Community Feature:** Issue reporting/tracking with tracking codes ✅
- **Safety Feature:** Explainable scam detection ✅
- **Emergency Feature:** Emergency contacts and guides ✅
- **AI Everyday Assistant:** Free local AI engine with automatic Gemini → OpenAI → Local fallback *(live production currently runs Local AI mode until Gemini key and updated code are deployed)*
- **Login/Authentication:** JWT authentication with bcrypt password hashing ✅

## License

MIT License — Free and open source for everyone.
