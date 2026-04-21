# 🧬 DNA ANALYZER — QUICK REFERENCE CARD

## Copy-Paste These Commands (In Order)

### 1️⃣ SETUP ENVIRONMENT (2 min)

```powershell
# Navigate to project
cd C:\Users\LOQ\OneDrive\Desktop\project-dna-analyzer\project-dna-analyzer

# Create env files from template
copy .env.example backend\.env
copy .env.example frontend\.env.local

# Edit backend env (REQUIRED)
notepad backend\.env
```

**PASTE INTO backend\.env:**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres
REDIS_URL=redis://localhost:6379
BETTER_AUTH_SECRET=my-secret-key-min-32-chars-here-1234567890
GITHUB_CLIENT_ID=paste_from_github_settings
GITHUB_CLIENT_SECRET=paste_from_github_settings
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 2️⃣ START LOCAL DATABASES (1 min)

**If using Docker:**
```powershell
# Terminal A
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# Terminal B
docker run --name redis -p 6379:6379 -d redis:7
```

**If using cloud (FASTER):**
- PostgreSQL: https://neon.tech → Create project → Copy connection string
- Redis: https://upstash.com → Create Redis → Copy connection string
- Update DATABASE_URL and REDIS_URL in backend\.env

### 3️⃣ INSTALL (1 min)

```powershell
pnpm install
```

### 4️⃣ DATABASE SETUP (30 sec)

```powershell
pnpm --filter backend run prisma:migrate -- --name init
```

### 5️⃣ RUN (30 sec)

```powershell
pnpm dev
```

✅ **Done!** Both running:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000

---

## TEST IT (5 min)

```
1. Open http://localhost:3000
2. Click "Start Analyzing" → GitHub sign in
3. Paste: https://github.com/facebook/react
4. Watch 7-step progress (30-60 sec)
5. See beautiful report! 🎉
```

---

## DAILY COMMANDS

```powershell
# Run everything
pnpm dev

# View logs
Get-Content backend/logs/app.log -Tail 20

# Database GUI (http://localhost:5555)
pnpm --filter backend run prisma:studio

# Restart from scratch
pnpm install
pnpm --filter backend run prisma:migrate:reset
pnpm dev
```

---

## GITHUB OAUTH SETUP (5 min)

1. Go: https://github.com/settings/developers
2. Click: "New OAuth App"
3. Fill:
   - Application name: `DNA Analyzer`
   - Homepage: `http://localhost:3000`
   - Callback: `http://localhost:3000/auth/callback/github`
4. Copy: Client ID → GITHUB_CLIENT_ID in backend\.env
5. Copy: Client Secret → GITHUB_CLIENT_SECRET in backend\.env

---

## IF SOMETHING BREAKS

```powershell
# Port in use?
netstat -ano | findstr :3000
taskkill /PID <pid> /F

# Database broken?
pnpm --filter backend run prisma:migrate:reset

# Build errors?
pnpm install
pnpm build

# Clear everything
rm -r node_modules backend\dist backend\.next
rm pnpm-lock.yaml
pnpm install
pnpm dev
```

---

## FILES YOU NEED TO READ

| File | When |
|------|------|
| START_HERE.md | First (overview) |
| RUNME.md | Execute step by step |
| TEST_PLAN.md | Verify it works |
| SETUP.md | Troubleshooting |
| QUICKSTART.md | Commands reference |

---

## WHAT'S RUNNING

```
Frontend (Port 3000)
  ├─ Landing page
  ├─ GitHub OAuth login
  ├─ Analysis form
  ├─ Progress polling
  └─ Report viewer

Backend (Port 4000)
  ├─ REST API
  ├─ Job queue (Bull)
  ├─ Analysis engine (7 steps)
  └─ Database queries (Prisma)

Database (PostgreSQL)
  ├─ Users (GitHub profiles)
  ├─ Sessions (auth)
  ├─ Jobs (analysis status)
  └─ Reports (results)

Cache (Redis)
  ├─ Job queue
  ├─ Report caching
  └─ Rate limits
```

---

## SUCCESS LOOKS LIKE

```
✅ Frontend loads at http://localhost:3000
✅ Backend health check: curl http://localhost:4000/health
✅ Can sign in with GitHub
✅ Can analyze a repo
✅ Progress bar animates (7 steps)
✅ Report renders with data
✅ No errors in logs
```

---

## 🎯 NEXT STEPS

1. **Now**: Follow the "Copy-Paste These Commands" section above
2. **After setup**: Read RUNME.md for detailed steps
3. **After testing**: Read TEST_PLAN.md to verify everything
4. **For issues**: Check SETUP.md or TROUBLESHOOTING section above
5. **For production**: Read DEPLOYMENT.md

---

## ⏱️ TIME ESTIMATES

| Step | Time |
|------|------|
| Setup env | 2 min |
| Start DBs | 1 min |
| Install | 2 min |
| Migrate | 1 min |
| Run | 1 min |
| First test | 5 min |
| **TOTAL** | **~15 min** |

---

**Ready to run? Start with "Copy-Paste These Commands" above! 🚀**
