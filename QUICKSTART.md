# 🚀 Quick Start (Copy-Paste)

## ⚡ Ultra-Fast Setup (5 minutes)

### 1. Get OAuth Credentials (2 min)

Visit: https://github.com/settings/developers → New OAuth App
- **Name**: DNA Analyzer
- **Homepage**: http://localhost:3000  
- **Callback**: http://localhost:3000/auth/callback/github

Copy the **Client ID** and **Client Secret** for next step.

### 2. Setup Environment (1 min)

Open PowerShell in project root:

```powershell
# Copy template env files
copy .env.example backend\.env
copy .env.example frontend\.env.local

# Edit backend\.env with your values
notepad backend\.env
```

Paste in `backend\.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/dna_analyzer
REDIS_URL=redis://localhost:6379
BETTER_AUTH_SECRET=my-super-secret-key-at-least-32-chars-long!!!!
GITHUB_CLIENT_ID=paste_your_github_id_here
GITHUB_CLIENT_SECRET=paste_your_github_secret_here
GOOGLE_CLIENT_ID=skip_for_now
GOOGLE_CLIENT_SECRET=skip_for_now
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Start Local Services (1 min)

If using **Docker**:
```bash
# PostgreSQL
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# Redis
docker run --name redis -p 6379:6379 -d redis:7
```

Or use **cloud free tier**:
- PostgreSQL: https://neon.tech (free tier)
- Redis: https://upstash.com (free tier)

### 4. Install & Run (1 min)

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm --filter backend run prisma:migrate -- --name init

# Start both frontend + backend
pnpm dev
```

✅ Done! Your app is now running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Database Studio**: `pnpm --filter backend run prisma:studio`

---

## 🧪 Test It

1. Open http://localhost:3000
2. Click "Start Analyzing" → Sign in with GitHub
3. Paste: `https://github.com/facebook/react`
4. Watch the analysis run (7 steps, ~60 seconds)
5. View the beautiful report!

---

## 📊 Commands Reference

```bash
# Development
pnpm dev                              # Run frontend + backend together
pnpm dev:frontend                     # Run frontend only (port 3000)
pnpm dev:backend                      # Run backend only (port 4000)

# Database
pnpm --filter backend run prisma:studio          # Open database GUI
pnpm --filter backend run prisma:migrate:reset   # ⚠️ Reset database (DESTRUCTIVE)
pnpm --filter backend run prisma:migrate -- --name <name>  # Create migration

# Logs
tail -f backend/logs/app.log          # Watch backend logs
tail -f backend/logs/error.log        # Watch errors only

# Testing
pnpm build                            # Build both services
pnpm --filter backend build           # Build backend only
pnpm --filter frontend build          # Build frontend only
```

---

## 🆘 Stuck? Troubleshoot

### "Connection refused" (Database)
```bash
# Check PostgreSQL is running
psql -U postgres  # or use Neon cloud version

# Update DATABASE_URL in backend/.env
```

### "ECONNREFUSED" (Redis)
```bash
# Check Redis is running
redis-cli ping

# Or use Upstash cloud version
```

### "GITHUB_CLIENT_ID not found"
- Go to https://github.com/settings/developers
- Create new OAuth app
- Copy credentials to `backend/.env`

### Port 3000 or 4000 in use
```bash
# Find & kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Build errors
```bash
# Full clean rebuild
rm -r node_modules backend/dist backend/.next
rm pnpm-lock.yaml
pnpm install
pnpm build
```

---

## 🎯 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Browser (Port 3000)                │
│                      Next.js Frontend                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • Landing Page                                       │   │
│  │ • GitHub OAuth Login                                 │   │
│  │ • Analyze Form                                       │   │
│  │ • Real-time Progress Polling                         │   │
│  │ • Beautiful Report Visualizations                    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↕ (HTTP API)
┌─────────────────────────────────────────────────────────────┐
│                  Backend (Port 4000)                         │
│                Express + TypeScript                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ API Routes:                                          │   │
│  │ • POST /auth (OAuth callback)                        │   │
│  │ • POST /analyze (create job)                         │   │
│  │ • GET /analyze/:jobId (poll progress)                │   │
│  │ • GET /reports (list reports)                        │   │
│  │ • GET /reports/:id (fetch report)                    │   │
│  │ • GET /github/search (search repos)                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                              ↕                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Bull Queue (Redis)                                   │   │
│  │ • 3 Concurrent Workers                               │   │
│  │ • 7-Step Analysis Pipeline                           │   │
│  │ • Automatic Retry on Fail                            │   │
│  └──────────────────────────────────────────────────────┘   │
│                              ↕                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Analyzers:                                           │   │
│  │ • Complexity Analysis                                │   │
│  │ • Commit Pattern Analysis                            │   │
│  │ • Risk Area Identification                           │   │
│  │ • Developer Behavior Profiling                       │   │
│  │ • Health Score Calculation                           │   │
│  └──────────────────────────────────────────────────────┘   │
│                              ↕                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ GitHub API (OAuth)                                   │   │
│  │ • Fetch repo metadata                                │   │
│  │ • Get commits, contributors, file tree               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│              Databases (External Services)                   │
│  • PostgreSQL (Neon): Store users, jobs, reports            │
│  • Redis (Upstash): Job queue, caching, rate limiting       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📈 What Happens in Analysis

When you paste `https://github.com/facebook/react`:

1. **Frontend** → `POST /analyze` with repo URL
2. **Backend** → Creates AnalysisJob in DB (status: PENDING)
3. **Bull Queue** → Enqueues job for worker processing
4. **Worker** → Picks up job, starts 7-step pipeline:
   - 5% — Fetch repo metadata
   - 20% — Analyze file complexity
   - 45% — Analyze commit patterns
   - 65% — Identify risk areas
   - 80% — Profile developers
   - 95% — Calculate health score
   - 100% — Save report to DB
5. **Frontend** → Polls every 3 seconds for progress
6. **Report Page** → Auto-redirect on completion
7. **Cache** → Report cached in Redis for 1 hour

Total time: ~30-60 seconds (depends on repo size & GitHub API rate limits)

---

## 🔐 Security Notes

- **Tokens**: GitHub OAuth tokens encrypted with AES-256-GCM before DB storage
- **Sessions**: 30-day expiry, httpOnly cookies
- **Rate Limiting**: 5 requests/hour per user per endpoint
- **CORS**: Only accepts requests from FRONTEND_URL
- **CSP Headers**: Protects against XSS attacks
- **Input Validation**: All inputs validated with Zod schemas

---

## 🎓 Learn More

- [Full Setup Guide](./SETUP.md)
- [Architecture Overview](./README.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [API Documentation](./API.md)

Enjoy analyzing! 🚀
