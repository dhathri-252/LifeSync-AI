# LifeSync AI — Free Public Deployment Guide (Neon + Render)

This guide covers deploying **LifeSync AI** publicly using free-tier services only:
- **Database**: [Neon](https://neon.tech) Free Serverless PostgreSQL
- **Backend API**: [Render](https://render.com) Free Web Service (FastAPI)
- **Frontend Web App**: [Render](https://render.com) Free Static Site (React + Vite)

> Note: A starter [`render.yaml`](../render.yaml) Blueprint is also included at the repository root with `plan: free` for both services.

---

## 1. Create Free PostgreSQL Database on Neon

1. Sign in at **Neon** (`https://console.neon.tech`) and click **Create a project**.
2. Choose **Free Plan**, select PostgreSQL 16 (or latest), and pick a region close to your Render region (e.g., US East / Oregon / Frankfurt).
3. Copy the **Connection String** from the Neon Dashboard (it looks like:
   `postgresql://<user>:<password>@<host>/<dbname>?sslmode=require`).
4. Keep this connection string secret — never commit it to Git.
   - LifeSync AI automatically normalizes `postgres://` and `postgresql://` to `postgresql+psycopg://` via [`backend/app/core/config.py`](../backend/app/core/config.py) and uses serverless-friendly SQLAlchemy pooling (`pool_pre_ping=True`, `pool_recycle=300`).
   - All tables and initial seed records are created automatically on first startup (`init_db()` in [`backend/app/main.py`](../backend/app/main.py)), or you can run `python -m app.database.init_db` manually.

---

## 2. Deploy Backend API on Render (Free Web Service)

1. In the **Render Dashboard**, click **New +** → **Web Service**.
2. Connect the GitHub repository `dhathri-252/LifeSync-AI` (branch `main`).
3. Configure the service:
   - **Name**: `lifesync-ai-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Instance Type**: `Free`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/health`
4. Add **Environment Variables** in Render (never commit real values):
   - `PYTHON_VERSION` = `3.12.8`
   - `ENVIRONMENT` = `production`
   - `DEBUG` = `false`
   - `DATABASE_URL` = *(your Neon PostgreSQL connection string with `?sslmode=require`)*
   - `SECRET_KEY` = *(strong random 32+ character string, e.g., generated via `openssl rand -hex 32`)*
   - `ACCESS_TOKEN_EXPIRE_MINUTES` = `1440`
   - `CORS_ORIGINS` = `https://<your-frontend-service>.onrender.com` *(update immediately after creating the frontend Static Site)*
   - `OPENAI_API_KEY` = *(optional — leave blank to use the free built-in local AI engine)*
   - Production startup does **not** seed the local-development demo account.
5. Click **Create Web Service** and wait for the deploy to finish.
6. Note your backend URL, e.g., `https://lifesync-ai-api.onrender.com`.

---

## 3. Deploy Frontend on Render (Free Static Site)

1. In the **Render Dashboard**, click **New +** → **Static Site**.
2. Connect the same repository `dhathri-252/LifeSync-AI` (branch `main`).
3. Configure the static site:
   - **Name**: `lifesync-ai-web`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
4. Add **Environment Variable**:
   - `VITE_API_URL` = `https://lifesync-ai-api.onrender.com` *(your Render backend URL, no trailing slash)*
5. Configure **Redirects / Rewrites** (required for React Router client-side routes like `/safety`, `/community`, `/health`):
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`
6. Click **Create Static Site** and note your public frontend URL, e.g., `https://lifesync-ai-web.onrender.com`.

---

## 4. Connect Frontend and Backend

1. Go back to your Render **Backend Web Service** (`lifesync-ai-api`) → **Environment**.
2. Set `CORS_ORIGINS` to include both your exact public frontend URL **and** `https://localhost` (required by the Capacitor Android app WebView), e.g.:
   `https://lifesync-ai-web.onrender.com,https://localhost`
   *(No trailing slashes; separate multiple origins with commas.)*
3. Save changes so the backend redeploys with the updated CORS allowlist.

---

## 5. Verify the Public Website & PWA

Once both Render services show **Live**:
1. **Health & DB check**: Open `https://<your-backend>.onrender.com/health` and confirm:
   `{"status":"ok","app":"LifeSync AI","version":"1.0.0","database":"connected"}`.
2. **Frontend routing**: Open `https://<your-frontend>.onrender.com/dashboard` and refresh directly on `/safety` and `/community` to verify the `/* -> /index.html` SPA rewrite works.
3. **PWA Installability**: Open the public site in Chrome on desktop or Android and verify the **Install** prompt / "Add to Home Screen" option appears (`manifest.webmanifest` + service worker active).
4. **Auth & Guest access**: Register a new account or click **Continue as Guest** on `/login` and confirm `/profile` loads your user state.
5. **Database persistence**: Submit a community issue on `/community`, note its `LS-2026-XXXX` tracking code, refresh the page, and track the code again.
6. **AI & Scam Analyzer**: Run a test scan on `/safety` and send a message on `/ai` to confirm live API responses.

> Reminder: Render Free Web Services sleep after 15 minutes of inactivity; the first request after idle may take 30–60 seconds to wake up.

For logical PostgreSQL backups and restore instructions, see
[Backup and Recovery](BACKUP_AND_RECOVERY.md).

---

## 6. Build & Install the Android App (Free via GitHub Actions)

The Android project lives in `frontend/android/` (Capacitor `ai.lifesync.app`) and connects to the exact same FastAPI + Neon PostgreSQL backend.

### Option A — Free Cloud APK Build (No Android Studio Needed)
1. In GitHub repository **Settings** → **Secrets and variables** → **Actions** → **Variables**, add:
   - `VITE_API_URL` = `https://<your-backend>.onrender.com`
2. Open the **Actions** tab → **Build Android Debug APK** → **Run workflow**.
3. Download the generated **`lifesync-ai-android-debug-apk`** artifact (`app-debug.apk`).
4. Transfer `app-debug.apk` to an Android phone, allow installation from that source when prompted, and install **LifeSync AI**.

### Option B — Local Android Build (Optional)
If you install JDK 21 and Android Studio locally:
```bash
cd frontend
VITE_API_URL=https://<your-backend>.onrender.com npm run cap:sync
cd android
./gradlew assembleDebug
```
The output APK is created at `frontend/android/app/build/outputs/apk/debug/app-debug.apk`.
