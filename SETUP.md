# 🧬 Project DNA Analyzer — Local Development Setup

## Prerequisites

You need to have installed:
- **Node.js** v18+ (check: `node --version`)
- **pnpm** v8+ (install: `npm install -g pnpm` or `choco install pnpm`)
- **PostgreSQL** (local or cloud: Neon, Railway, etc.)
- **Redis** (local or cloud: Upstash, etc.)

---

## 1️⃣ Setup Environment Variables

Copy `.env.example` to actual `.env` files:

```bash
# Create backend .env
copy .env.example backend/.env

# Create frontend .env.local  
copy .env.example frontend/.env.local
```

### Edit `backend/.env`:
```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@ep-xxxxx.us-east-1.neon.tech/dbname?sslmode=require

# Cache Queue (Upstash Redis)
REDIS_URL=redis://:token@xxxxx-xxxxx.upstash.io:xxxxx

# Authentication
BETTER_AUTH_SECRET=your-32-random-chars-here-min32!!!
GITHUB_CLIENT_ID=your_github_oauth_app_id
GITHUB_CLIENT_SECRET=your_github_oauth_app_secret
GOOGLE_CLIENT_ID=your_google_oauth_app_id
GOOGLE_CLIENT_SECRET=your_google_oauth_app_secret

# Encryption (32-char hex string for AES-256)
ENCRYPTION_KEY=your32charencryptionkeyhere1234567

PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
```

---

## 2️⃣ Get OAuth Credentials (GitHub + Google)

### GitHub OAuth
1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - Application name: `DNA Analyzer`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/auth/callback/github`
4. Copy **Client ID** and **Client Secret** → paste in `backend/.env`

### Google OAuth (Optional)
1. Go to https://console.cloud.google.com/
2. Create new project or select existing
3. Enable "Google+ API"
4. Create OAuth 2.0 Desktop credentials
5. Copy credentials → paste in `backend/.env`

---

## 3️⃣ Database Setup

### Local PostgreSQL (Windows)
```bash
# Install PostgreSQL from https://www.postgresql.org/download/windows/
# Or use Docker:
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# Connect and create database:
psql -U postgres
CREATE DATABASE dna_analyzer;
```

Then set in `.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/dna_analyzer
```

### Cloud PostgreSQL (Neon — Recommended)
1. Go to https://neon.tech/
2. Sign up free
3. Create project → copy connection string → paste in `.env`

---

## 4️⃣ Redis Setup

### Local Redis (Windows with WSL/Docker)
```bash
# Using Docker:
docker run --name redis -p 6379:6379 -d redis:7

# Test: redis-cli ping (should return PONG)
```

Then set in `.env`:
```env
REDIS_URL=redis://localhost:6379
```

### Cloud Redis (Upstash — Recommended)
1. Go to https://console.upstash.com/
2. Sign up free
3. Create Redis database → copy URL → paste in `.env`

---

## 5️⃣ Install Dependencies

```bash
# From project root
pnpm install

# Verify workspaces installed:
pnpm list --depth=0
```

---

## 6️⃣ Run Database Migrations

```bash
# From project root (auto-runs in backend context)
pnpm --filter backend run prisma:migrate -- --name init

# This will:
# - Create all tables (User, Session, AnalysisJob, Report)
# - Seed any fixtures (if any)
# - Generate Prisma Client
```

Check migration success:
```bash
pnpm --filter backend run prisma:studio
# Opens http://localhost:5555 to browse database visually
```

---

## 7️⃣ Start Development Servers

### Option A: Run Both Concurrently (Recommended)
```bash
# From project root - starts frontend + backend together
pnpm dev

# Output should show:
# - Backend: listening on port 4000
# - Frontend: started on port 3000
```

### Option B: Run Separately (For Debugging)

**Terminal 1 — Backend:**
```bash
pnpm dev:backend
# Starts Express on http://localhost:4000
# Bull worker processes analysis jobs
# Winston logs to console + logs/ folder
```

**Terminal 2 — Frontend:**
```bash
pnpm dev:frontend
# Starts Next.js on http://localhost:3000
# Hot-reload enabled
```

---

## 8️⃣ Verify Everything is Running

Open browser:
- **Frontend**: http://localhost:3000 → should see DNA Analyzer landing page
- **Backend Health**: http://localhost:4000/health → should return `{ status: 'ok', uptime: ... }`

---

## 9️⃣ Test the Full Flow

### 1. Sign In
- Go to http://localhost:3000
- Click "Start Analyzing" → Sign in with GitHub
- Authorize the app
- Should redirect to dashboard

### 2. Analyze a Repository
- Go to Analyze page
- Paste: `https://github.com/facebook/react` (or any public repo)
- Click "Start Analysis"
- Watch progress bar animate through 7 steps
- After 30-60s, auto-redirect to report page

### 3. View Report
- See health score gauge (should be 0-100)
- Check tabs: Overview, Commits, Risk, Contributors, Raw Data
- Try deleting a report and confirming

### 4. Monitor Backend
- Check `logs/app.log` and `logs/error.log` for activity
- Monitor Redis: `redis-cli KEYS "*"` to see cached reports

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 4000 or 3000
netstat -ano | findstr :4000

# Kill process (Windows)
taskkill /PID <PID> /F
```

### Database Connection Error
```bash
# Check DATABASE_URL is correct
echo %DATABASE_URL%

# Test connection
pnpm --filter backend run prisma:db:push

# Or reset (⚠️ deletes data):
pnpm --filter backend run prisma:migrate:reset
```

### Redis Connection Error
```bash
# Check Redis is running
redis-cli ping

# Or use online Upstash:
# https://console.upstash.com/ → copy REDIS_URL
```

### GitHub OAuth Not Working
- Verify callback URL matches: `http://localhost:3000/auth/callback/github`
- Check CLIENT_ID and SECRET are correct in `.env`
- Clear browser cookies and retry

### Build Fails
```bash
# Clear cache and reinstall
rm -r node_modules
rm pnpm-lock.yaml
pnpm install
pnpm build
```

---

## 📁 Project Structure Reminder

```
project-dna-analyzer/
├── backend/              ← Express + Bull + Prisma
│   ├── src/
│   ├── prisma/
│   └── .env
├── frontend/             ← Next.js + React
│   ├── app/
│   ├── components/
│   └── .env.local
├── shared/               ← TypeScript types
│   └── types/
├── package.json          ← Root pnpm workspace
└── pnpm-workspace.yaml
```

---

## 🚀 What Happens When You Run

### Backend (`pnpm dev:backend`)
1. **Starts Express server** on port 4000
2. **Connects to PostgreSQL** and runs migrations if needed
3. **Connects to Redis** for Bull queue
4. **Starts Bull worker** (processes 3 jobs concurrently)
5. **Listens for requests** from frontend

### Frontend (`pnpm dev:frontend`)
1. **Starts Next.js dev server** on port 3000
2. **Hot-reload enabled** for instant code changes
3. **Connects to backend** at `http://localhost:4000`
4. **Shows landing page** with GitHub OAuth buttons

### Full Analysis Flow
1. User submits repo URL
2. Frontend calls `POST /analyze` → backend creates job
3. Job enqueued to Bull queue in Redis
4. Worker picks up job (within 3 concurrent limit)
5. Worker runs 7-step analyzer pipeline:
   - Fetches repo metadata from GitHub API
   - Analyzes file complexity
   - Analyzes commit patterns
   - Identifies risk areas
   - Profiles developers
   - Calculates health score
   - Saves report to PostgreSQL
6. Frontend polls `GET /analyze/:jobId` every 3 seconds
7. On completion, frontend redirects to report page
8. Report fetched from PostgreSQL (or Redis cache)

---

## 📝 Environment Variable Checklist

Before running, ensure you have:
- [ ] `DATABASE_URL` pointing to a PostgreSQL database
- [ ] `REDIS_URL` pointing to a Redis instance
- [ ] `BETTER_AUTH_SECRET` (any 32+ char string)
- [ ] `GITHUB_CLIENT_ID` from https://github.com/settings/developers
- [ ] `GITHUB_CLIENT_SECRET` from https://github.com/settings/developers
- [ ] `ENCRYPTION_KEY` (32-char hex string, or generate: `node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"`)
- [ ] `FRONTEND_URL` set to `http://localhost:3000`
- [ ] `NEXT_PUBLIC_API_URL` set to `http://localhost:4000`

---

## Next Steps

✅ Complete setup above
✅ Run `pnpm dev` and open http://localhost:3000
✅ Test full flow with a public GitHub repo
✅ Check logs for any errors
✅ Explore dashboard, reports, and visualizations

For production deployment → see [DEPLOYMENT.md](./DEPLOYMENT.md)
