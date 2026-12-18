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

## License

MIT License — Free and open source for everyone.
