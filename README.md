# 🧬 Project DNA Analyzer

A production-grade monorepo that analyses any GitHub repository and generates a deep "DNA report" covering complexity, commit behaviour, risk areas, developer patterns, and an overall health score.

## Architecture

```
project-dna-analyzer/
├── frontend/    → Next.js 14 App Router  (Vercel)
├── backend/     → Node.js + Express      (Railway)
└── shared/      → TypeScript types       (workspace package)
```

Frontend calls backend over HTTP via `NEXT_PUBLIC_API_URL`.

---

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm 8+
- PostgreSQL (Neon DB recommended)
- Redis (Upstash recommended)
- GitHub OAuth App

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env
# Fill in DATABASE_URL, REDIS_URL, GITHUB_CLIENT_ID/SECRET, ENCRYPTION_KEY

# Frontend
cp frontend/.env.local.example frontend/.env.local
# Fill in NEXT_PUBLIC_API_URL
```

**ENCRYPTION_KEY** must be exactly 32 hex characters (= 16 bytes).
Generate one with: `node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"`

### 3. Run database migrations

```bash
cd backend
pnpm prisma migrate dev --name init
pnpm prisma generate
cd ..
```

### 4. Run both services

```bash
pnpm dev
```

- Frontend: http://localhost:3000
- Backend:  http://localhost:4000

---

## GitHub OAuth Setup

1. Go to GitHub → Settings → Developer Settings → OAuth Apps → New OAuth App
2. Homepage URL: `http://localhost:3000`
3. Callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Secret into `backend/.env`

---

## Analysis Pipeline

The backend runs a 7-step pipeline for each submitted repo:

| Step | Progress | Task |
|------|----------|------|
| 1 | 5%  | Fetch repository metadata & language breakdown |
| 2 | 20% | Analyse file complexity (size, depth, language count) |
| 3 | 45% | Analyse commit patterns (velocity, hygiene, bus factor, heatmap) |
| 4 | 65% | Identify risk areas (churn, ownership, lockfile, staleness) |
| 5 | 80% | Profile developer behaviour (ghost contributors, churn ratios) |
| 6 | 95% | Calculate health score A–F |
| 7 | 100% | Save report to PostgreSQL, cache in Redis |

### Health Score Formula

```
healthScore = complexity×0.25 + commits×0.25 + (100-risk)×0.30 + velocity×0.20
```

| Grade | Score |
|-------|-------|
| A | ≥ 90 |
| B | ≥ 75 |
| C | ≥ 60 |
| D | ≥ 40 |
| F | < 40  |

---

## Deployment

### Frontend → Vercel
- Root directory: `frontend/`
- Env vars: `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_URL`

### Backend → Railway
- Root directory: `backend/`
- Start command: `pnpm build && pnpm start`
- Add all backend env vars
- Build command: `pnpm prisma generate && pnpm prisma migrate deploy && pnpm build`

### Database → Neon DB
- Create project → copy `DATABASE_URL`

### Cache + Queue → Upstash Redis
- Create Redis instance → copy URL in ioredis format: `redis://:token@host:port`

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Zustand, React Hook Form |
| Backend | Node.js, Express, TypeScript, Prisma, Bull |
| Database | PostgreSQL (Neon) |
| Cache/Queue | Redis (Upstash) + ioredis |
| Auth | Better Auth (GitHub + Google OAuth) |
| GitHub API | Octokit |
| Logging | Winston |
| Validation | Zod |

---

## Project Structure (Backend)

```
backend/src/
├── analyzers/          # 5 analysis modules + orchestrator
├── controllers/        # Route handlers (thin layer)
├── lib/                # prisma, redis, logger, crypto, octokit
├── middleware/         # auth, rate-limit, validate, errorHandler
├── queue/              # Bull queue + worker
├── routes/             # Express routers
├── services/           # Business logic
└── validations/        # Zod schemas
```

## Project Structure (Frontend)

```
frontend/
├── app/
│   ├── (auth)/login        # Login page
│   ├── (dashboard)/
│   │   ├── dashboard       # Overview + recent reports
│   │   ├── analyze         # Submit + live progress
│   │   └── reports/[id]    # Full DNA report
├── components/
│   ├── analyze/            # Form, progress, search
│   ├── reports/            # Gauge, heatmaps, risk, contributors
│   └── shared/             # EmptyState, Spinner, ConfirmDialog
├── hooks/                  # useAnalysis, useReports, useGithubSearch
├── store/                  # Zustand (analysis + reports)
└── lib/                    # axios instance, auth client, utils
```
