# 🚀 START HERE — 3 Files to Read

## 📖 Reading Order

1. **👉 THIS FILE** — Overview (you're reading it)
2. **[RUNME.md](./RUNME.md)** — Step-by-step checklist (execute this)
3. **[QUICKSTART.md](./QUICKSTART.md)** — Copy-paste commands
4. **[SETUP.md](./SETUP.md)** — Detailed reference guide

---

## ⚡ 60-Second Summary

```
Step 1: Get GitHub OAuth credentials (2 min)
        → https://github.com/settings/developers

Step 2: Start PostgreSQL + Redis (1 min)
        → docker run ... (or cloud free tier)

Step 3: Edit .env files (2 min)
        → DATABASE_URL, REDIS_URL, GITHUB credentials

Step 4: Install + Migrate (3 min)
        → pnpm install
        → pnpm --filter backend run prisma:migrate -- --name init

Step 5: Run (30 sec)
        → pnpm dev

Step 6: Test (5 min)
        → http://localhost:3000
        → Sign in with GitHub
        → Analyze a repo!

TOTAL TIME: 15 minutes ⏱️
```

---

## 🎯 TL;DR — Just Run These Commands

```powershell
# 1. Setup env files
copy .env.example backend\.env
copy .env.example frontend\.env.local

# 2. Edit backend\.env with your values
notepad backend\.env
# → Add DATABASE_URL, REDIS_URL, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET

# 3. Install
pnpm install

# 4. Database
pnpm --filter backend run prisma:migrate -- --name init

# 5. Run
pnpm dev

# 6. Visit
# http://localhost:3000
```

---

## 📁 Important Files to Know

### Configuration
- `.env.example` — Template (copy this)
- `backend/.env` — Backend configuration (YOU create this)
- `frontend/.env.local` — Frontend configuration (YOU create this)

### Documentation
- **RUNME.md** ← START HERE for execution
- **QUICKSTART.md** — Copy-paste commands
- **SETUP.md** — Detailed configuration guide
- **README.md** — Project overview
- **DEPLOYMENT.md** — Production guide (read after testing)

### Code Structure
```
backend/src/
├── index.ts                    ← Entry point
├── app.ts                      ← Express config
├── analyzers/                  ← 7-step pipeline
├── controllers/                ← Route handlers
├── services/                   ← Business logic
├── routes/                     ← API endpoints
├── middleware/                 ← Auth, validation, logging
├── queue/                      ← Bull job queue + worker
├── lib/                        ← Helpers (logger, crypto, prisma, redis)
└── validations/                ← Zod schemas

frontend/app/
├── page.tsx                    ← Landing page
├── (auth)/login/               ← Sign in page
└── (dashboard)/                ← Main app (protected)
    ├── dashboard/              ← Stats dashboard
    ├── analyze/                ← Analysis page
    └── reports/                ← Reports list + detail

shared/types/
├── api.ts                      ← ApiResponse<T>
├── analysis.ts                 ← JobStatus, AnalysisProgress
├── report.ts                   ← Report, HealthScore, SubScores
└── github.ts                   ← GitHub types
```

---

## 🔗 External Services Needed (Free Tier Available)

### Required

| Service | Purpose | Free Tier | Link |
|---------|---------|-----------|------|
| **PostgreSQL** | Database | 0.5GB | https://neon.tech OR local Docker |
| **Redis** | Job queue | 10,000 ops/day | https://upstash.com OR local Docker |
| **GitHub OAuth** | Authentication | Unlimited | https://github.com/settings/developers |

### Optional

| Service | Purpose | Link |
|---------|---------|------|
| Google OAuth | Extra login option | https://console.cloud.google.com |

---

## 🏃 Quick Status Check

To verify everything is running:

```bash
# Check frontend
curl http://localhost:3000  # Should return HTML

# Check backend health
curl http://localhost:4000/health  # Should return { "status": "ok" }

# Check database
pnpm --filter backend run prisma:studio  # Opens GUI at http://localhost:5555

# Check Redis
redis-cli ping  # Should return PONG
```

---

## 📊 Architecture Overview

```
┌─────────────────────────┐
│   Browser Port 3000     │
│   Next.js Frontend      │
│  (Landing + Dashboard)  │
└────────────┬────────────┘
             │ HTTP API
┌────────────▼────────────┐
│   Server Port 4000      │
│  Express + Bull Queue   │
│  (API + Job Processing) │
└────────────┬────────────┘
             │
    ┌────────┴────────┐
    │                 │
PostgreSQL          Redis
(Users,Reports)   (Queue, Cache)
    │                 │
    │        ┌────────┘
    │        │
 Database  Job Workers
           (Analyzers)
```

---

## ⚙️ Environment Variables Quick Ref

### Backend (`backend/.env`)
```env
# Database
DATABASE_URL=postgresql://user:pass@host/db

# Cache/Queue
REDIS_URL=redis://host:port

# Auth
GITHUB_CLIENT_ID=xxxxx
GITHUB_CLIENT_SECRET=xxxxx
BETTER_AUTH_SECRET=xxxxx (32+ chars)
ENCRYPTION_KEY=xxxxx (32-char hex)

# Server
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
```

---

## 🎓 Learning Path

1. **Local Development** (you are here)
   - [ ] Get credentials
   - [ ] Setup .env
   - [ ] `pnpm dev`
   - [ ] Test full flow

2. **Explore Codebase**
   - [ ] Read `backend/src/analyzers/index.ts` (7-step pipeline)
   - [ ] Check `frontend/components/reports/` (visualizations)
   - [ ] Review `backend/src/services/github.service.ts` (API integration)

3. **Production Deployment** → See [DEPLOYMENT.md](./DEPLOYMENT.md)
   - [ ] Deploy frontend to Vercel
   - [ ] Deploy backend to Railway
   - [ ] Setup Neon DB + Upstash Redis
   - [ ] Configure GitHub OAuth with production URL

4. **Advanced Topics**
   - [ ] Add custom metrics
   - [ ] Implement exports (PDF, CSV)
   - [ ] Add team/workspace features
   - [ ] Setup monitoring & alerts

---

## 🆘 Quick Troubleshooting

| Problem | Fix |
|---------|-----|
| `DATABASE_URL not found` | Edit `backend/.env`, add your PostgreSQL URL |
| `Cannot connect to Redis` | Start Redis: `docker run redis:7 -p 6379:6379` |
| Port 3000/4000 in use | Kill process: `taskkill /PID <pid> /F` |
| GitHub OAuth fails | Check Client ID/Secret match in `backend/.env` |
| Database migration fails | Ensure PostgreSQL is running, URL is correct |
| Build errors | Run: `pnpm install` then `pnpm build` |

**More help:** See [SETUP.md](./SETUP.md) or [QUICKSTART.md](./QUICKSTART.md)

---

## 📝 Next Action

👉 **Read [RUNME.md](./RUNME.md)** for step-by-step instructions

Follow the checklist, run each step in order, and you'll have a fully functional app in ~15 minutes!

---

## 🎉 Success Looks Like

- ✅ Frontend loads at http://localhost:3000
- ✅ Backend running at http://localhost:4000
- ✅ Can sign in with GitHub OAuth
- ✅ Can submit a repo for analysis
- ✅ See progress bar animate through 7 steps
- ✅ Beautiful report renders with data
- ✅ Can view logs in `backend/logs/`

---

**Let's go! 🚀**
