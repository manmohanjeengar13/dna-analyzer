# 📋 EXECUTION CHECKLIST — Follow in Order

## ✅ Step 1: Get OAuth Credentials (GitHub)
**Time: 2 minutes**

1. Open: https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill form:
   - Application name: `DNA Analyzer`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/auth/callback/github`
4. Click "Create application"
5. **Copy these two values** → you'll need them soon:
   - Client ID (32-char hexadecimal)
   - Client Secret (40-char hexadecimal)

**Save both to a notepad file temporarily.**

---

## ✅ Step 2: Setup Local Databases
**Time: 3 minutes** — Choose ONE option:

### Option A: Docker (Easiest)
```powershell
# Terminal 1: PostgreSQL
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# Terminal 2: Redis  
docker run --name redis -p 6379:6379 -d redis:7

# Verify both started
docker ps

# Should show both containers running ✓
```

### Option B: Cloud Free Tier (Recommended for Production)

**PostgreSQL:**
1. Go to https://neon.tech/
2. Sign up (free tier)
3. Create project → copy "Connection string" (looks like: `postgresql://user:pass@host/db?sslmode=require`)

**Redis:**
1. Go to https://upstash.com/
2. Sign up (free tier)
3. Create Redis database → copy "Connection string" (looks like: `redis://:token@host:port`)

---

## ✅ Step 3: Configure Environment
**Time: 2 minutes**

```powershell
# From project root directory
cd C:\Users\LOQ\OneDrive\Desktop\project-dna-analyzer\project-dna-analyzer

# Copy env template
copy .env.example backend\.env
copy .env.example frontend\.env.local

# Edit backend\.env
notepad backend\.env
```

**In `backend\.env`, update these values:**

```env
# Database URL from Step 2
# If using Docker:
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres

# If using Neon (cloud):
DATABASE_URL=postgresql://user:password@ep-xxxxx.us-east-1.neon.tech/dbname?sslmode=require

---

# Redis URL from Step 2
# If using Docker:
REDIS_URL=redis://localhost:6379

# If using Upstash (cloud):
REDIS_URL=redis://:token@host:port

---

# GitHub OAuth credentials from Step 1
GITHUB_CLIENT_ID=<paste your 32-char Client ID>
GITHUB_CLIENT_SECRET=<paste your 40-char Client Secret>

# Random strings (can be anything, just long enough):
BETTER_AUTH_SECRET=my-super-secret-key-thats-at-least-32-characters-long!!!
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef

# Leave rest as-is:
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**In `frontend\.env.local`, keep defaults (no changes needed):**
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
```

---

## ✅ Step 4: Install Dependencies
**Time: 2-3 minutes**

```powershell
# From project root
cd C:\Users\LOQ\OneDrive\Desktop\project-dna-analyzer\project-dna-analyzer

# Install all packages (monorepo workspace)
pnpm install

# Wait for it to complete...
# Should end with: "Packages: xxx installed"
```

---

## ✅ Step 5: Setup Database
**Time: 1 minute**

```powershell
# Run migrations (creates tables in PostgreSQL)
pnpm --filter backend run prisma:migrate -- --name init

# You'll see:
# ✔ Generated Prisma Client
# ✔ Created migration
# ✔ Applied migration
```

**Verify success:**
```powershell
# Open database GUI (optional but cool!)
pnpm --filter backend run prisma:studio

# Opens http://localhost:5555
# Shows all tables: User, Session, AnalysisJob, Report
```

---

## ✅ Step 6: Start the Application
**Time: 30 seconds to launch**

```powershell
# From project root, run both services concurrently
pnpm dev

# You should see:
#
# [frontend] ▲ Next.js 14.x.x
# [frontend] - Local: http://localhost:3000
# [frontend] ✓ Ready in 2.5s
#
# [backend] Backend listening on port 4000 (development)
#
# Both ready! ✓
```

---

## ✅ Step 7: Test the App
**Time: 5 minutes**

### 1. Open Frontend
```
http://localhost:3000
```
Should see: DNA Analyzer landing page with "Start Analyzing" button

### 2. Sign In with GitHub
1. Click "Start Analyzing" button
2. Click "GitHub" button
3. Click "Authorize" when GitHub asks
4. Should redirect to Dashboard page

### 3. Run Your First Analysis
1. On Dashboard, go to "Analyze" tab
2. Paste a GitHub URL: `https://github.com/facebook/react`
3. Click "Start Analysis"
4. **Watch the progress bar:**
   - 5% — Fetching repository metadata
   - 20% — Analyzing file complexity
   - 45% — Analyzing commit patterns
   - 65% — Identifying risk areas
   - 80% — Profiling developer behavior
   - 95% — Calculating health score
   - 100% — Saving report

### 4. View the Report
After ~30-60 seconds, auto-redirect to report page showing:
- ✅ Health Score Gauge (0-100)
- ✅ Grade (A, B, C, D, F)
- ✅ Sub-scores (Complexity, Commits, Risk, Velocity)
- ✅ Risk Areas (accordion with severity)
- ✅ Top Complex Files
- ✅ 24×7 Commit Activity Heatmap
- ✅ Developer Insights
- ✅ All raw data in JSON

### 5. Test Other Features
- **Delete Report**: Click delete button → confirm
- **View Reports List**: Go to "Reports" page → see all analyses
- **Sign Out**: Click profile → logout
- **Search Repos**: Try analyzing another repo

---

## 🎯 Quick Reference — Common Commands

```powershell
# View logs while running
Get-Content backend\logs\app.log -Wait

# Stop servers
# Press Ctrl+C in terminal(s)

# Restart services
pnpm dev

# Reset database (⚠️ DELETES ALL DATA)
pnpm --filter backend run prisma:migrate:reset

# View database
pnpm --filter backend run prisma:studio

# Build for production
pnpm build
```

---

## 🆘 Troubleshooting Checklist

| Issue | Solution |
|-------|----------|
| "Connection refused" database | Check DATABASE_URL, verify PostgreSQL running |
| "ECONNREFUSED" Redis | Check REDIS_URL, verify Redis running (`redis-cli ping`) |
| Port 3000/4000 already in use | `netstat -ano \| findstr :3000` then `taskkill /PID <PID> /F` |
| GitHub OAuth not working | Verify Client ID/Secret copied correctly, check callback URL |
| "NEXT_PUBLIC_API_URL" error | Frontend .env.local is correct, restart dev server |
| Database tables don't exist | Run: `pnpm --filter backend run prisma:migrate -- --name init` |

---

## 📊 What to Expect

### First Analysis
- **Time**: 30-60 seconds (GitHub API limits)
- **Status**: PENDING → RUNNING → COMPLETED
- **Result**: Full 12-section report with visualizations

### Subsequent Analyses
- **Time**: Same ~30-60 seconds (real-time analysis)
- **Caching**: Reports cached in Redis for 1 hour
- **Rate Limit**: 5 analyses per hour per user

### Database
- **Users**: Stores GitHub OAuth profile
- **Sessions**: 30-day expiry
- **Analysis Jobs**: Status, progress, errors
- **Reports**: Full analysis results, rawData JSON

---

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Frontend loads without errors
- ✅ GitHub OAuth login works
- ✅ Dashboard shows "Welcome back, [Your Name]"
- ✅ Analysis form accepts repo URL
- ✅ Progress bar animates through all 7 steps
- ✅ Report page renders all components
- ✅ Health score gauge shows with color

---

## 📚 Next Steps After Testing

Once verified:
1. **Explore the code** — Check out `backend/src/analyzers/` for analysis logic
2. **Read SETUP.md** — Detailed configuration guide
3. **Deploy to production** — See DEPLOYMENT.md for Vercel + Railway
4. **Customize** — Add your own metrics, export formats, etc.

---

## 🆘 Still Stuck?

**Check logs:**
```powershell
# Backend logs
Get-Content backend\logs\app.log

# Frontend browser console
F12 in browser → Console tab

# Database connection
pnpm --filter backend run prisma:db:push -- --skip-generate
```

**Common fixes:**
```powershell
# Full clean reinstall
Remove-Item -Recurse node_modules
Remove-Item pnpm-lock.yaml
pnpm install
pnpm --filter backend run prisma:migrate -- --name init
pnpm dev
```

---

## 🚀 You're Ready!

Follow steps 1-7 in order, and you'll have a fully running local development environment.

**Estimated total time: 15-20 minutes** ⏱️

Let's go! 🎉
