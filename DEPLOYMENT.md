# PayTerms — Deployment Guide

**Track 3: AI Revenue Recovery** | **Stack:** Next.js 14 (App Router) + Python FastAPI + Scikit-Learn

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Environment Variables](#environment-variables)
4. [Backend Deployment (FastAPI)](#backend-deployment-fastapi)
5. [Frontend Deployment (Next.js)](#frontend-deployment-nextjs)
6. [Docker Deployment (Full Stack)](#docker-deployment-full-stack)
7. [Production Checklist](#production-checklist)

---

## Prerequisites

| Tool | Minimum Version | Purpose |
|------|----------------|---------|
| Python | 3.10+ | Backend ML Engine |
| Node.js | 18+ | Next.js Frontend |
| npm | 9+ | Frontend Package Manager |
| Git | Any | Version Control |

---

## Local Development

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd razorpay_buildathon/PayTerms
```

### 2. Start the Python ML Backend

```bash
# Create and activate virtual environment
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Start the FastAPI server
python main.py
```

> Backend is now running at **http://127.0.0.1:8000**
> Interactive API Docs: **http://127.0.0.1:8000/api/v1/docs**

---

### 3. Start the Next.js Frontend

Open a second terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment variables
copy .env.example .env.local    # Windows
# cp .env.example .env.local    # macOS/Linux

# Start the Next.js development server
npm run dev
```

> Frontend is now running at **http://localhost:3000**

---

## Environment Variables

### Backend (`backend/.env`)

```env
PROJECT_NAME="PayTerms API"
API_V1_STR="/api/v1"
PORT=8000
ENVIRONMENT="development"
CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"
NEXT_PUBLIC_APP_NAME="PayTerms"
```

> [!CAUTION]
> Never commit `.env` or `.env.local` files. Only `.env.example` files should be version-controlled.

---

## Backend Deployment (FastAPI)

### Option A — Railway / Render / Fly.io (Recommended for Buildathon)

1. Push backend code to a Git repository.
2. Create a new service in Railway/Render pointing to the `/PayTerms/backend` directory.
3. Set the **Start Command**:
   ```bash
   uvicorn PayTerms.backend.main:app --host 0.0.0.0 --port $PORT
   ```
4. Add environment variables from your `.env.example` in the dashboard.
5. Deploy — the service auto-detects Python and installs `requirements.txt`.

### Option B — Manual VPS (Ubuntu)

```bash
# Install dependencies
sudo apt update && sudo apt install python3.11 python3.11-venv -y

# Clone and setup
git clone <your-repo>
cd PayTerms/backend
python3.11 -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Run with Gunicorn (production WSGI)
pip install gunicorn
gunicorn -w 2 -k uvicorn.workers.UvicornWorker PayTerms.backend.main:app \
  --bind 0.0.0.0:8000 \
  --timeout 60 \
  --access-logfile - \
  --error-logfile -
```

### Option C — Docker

See [Docker Deployment](#docker-deployment-full-stack) below.

---

## Frontend Deployment (Next.js)

### Option A — Vercel (Recommended)

1. Push code to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Set the **Root Directory** to `PayTerms/frontend`.
4. Add environment variables:
   ```
   NEXT_PUBLIC_API_URL = https://your-backend-url.railway.app
   NEXT_PUBLIC_APP_NAME = PayTerms
   ```
5. Deploy — Vercel auto-detects Next.js and builds it.

### Option B — Self-hosted (Static Export + nginx)

```bash
cd PayTerms/frontend
npm run build

# The build output is in .next/
# Serve with Next.js standalone server:
npm start
```

---

## Docker Deployment (Full Stack)

### `backend/Dockerfile`

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "PayTerms.backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### `frontend/Dockerfile`

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
CMD ["npm", "start"]
```

### `docker-compose.yml` (root)

```yaml
version: "3.9"

services:
  backend:
    build:
      context: ./PayTerms/backend
    ports:
      - "8000:8000"
    environment:
      - ENVIRONMENT=production
      - CORS_ORIGINS=["http://localhost:3000"]
    restart: unless-stopped

  frontend:
    build:
      context: ./PayTerms/frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
      - NEXT_PUBLIC_APP_NAME=PayTerms
    depends_on:
      - backend
    restart: unless-stopped
```

Run the full stack with:

```bash
docker-compose up --build
```

---

## Production Checklist

> [!IMPORTANT]
> Complete all items before going live.

### Security
- [ ] All secrets in environment variables — nothing hardcoded
- [ ] CORS `allow_origins` restricted to actual frontend domain(s)
- [ ] HTTPS enabled on both backend and frontend domains
- [ ] `.env` and `venv/` confirmed in `.gitignore` and not pushed

### Backend (FastAPI)
- [ ] Running with `gunicorn` or `uvicorn` (not `python main.py` debug mode)
- [ ] `/api/v1/health` endpoint returning `HEALTHY`
- [ ] Request timeouts configured on all endpoints
- [ ] Structured error responses verified (`{ error: { code, message } }`)

### Frontend (Next.js)
- [ ] `NEXT_PUBLIC_API_URL` pointing to production backend URL
- [ ] Production build (`npm run build`) passing with zero lint/type errors
- [ ] Meta descriptions and title tags verified in `app/layout.tsx`
- [ ] Mobile responsiveness verified on iOS Safari and Chrome Android

### ML Engine
- [ ] Synthetic dataset generating correctly (`generator.py`)
- [ ] All 5 backend unit tests passing (`pytest`)
- [ ] Risk scores recalculating correctly after invoice resolution

---

## API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/v1/health` | GET | System health check |
| `/api/v1/summary` | GET | Merchant AR summary & health score |
| `/api/v1/invoices` | GET | Prioritized invoice queue (filterable) |
| `/api/v1/invoices/{id}` | GET | Single invoice with full SHAP breakdown |
| `/api/v1/invoices/{id}/resolve` | POST | Mark invoice paid — triggers feedback loop |
| `/api/v1/buyers` | GET | All B2B buyer profiles |
| `/api/v1/capital/health` | GET | RazorpayX Capital underwriting signals |
| `/api/v1/rescore` | POST | Manually trigger ML rescoring pass |

Interactive Swagger UI available at `/api/v1/docs` when running locally.
