# ✅ Verification Checklist — How to Know It Works

After running `pnpm dev`, use this checklist to verify everything is working.

---

## 🔍 Phase 1: Services are Running (30 seconds)

### 1.1 Backend Health Check
```bash
curl http://localhost:4000/health
```
**Expected response:**
```json
{
  "status": "ok",
  "uptime": 12.345
}
```
✅ If yes, backend is running correctly

**❌ If error:**
- Backend didn't start: Check terminal for errors, verify port 4000 is free
- Database not connected: Verify DATABASE_URL in backend/.env
- Redis not connected: Start Redis or fix REDIS_URL

---

### 1.2 Frontend Loads
Open browser: http://localhost:3000

**Expected view:**
- 🧬 DNA Analyzer logo
- "Decode Your Codebase's DNA" heading
- Feature cards (Complexity, Commits, Risk, Health)
- "Start Analyzing" button

✅ If yes, frontend is serving correctly

**❌ If blank/error:**
- Frontend didn't build: Check terminal for errors
- Port 3000 in use: Kill other process or change port
- .env.local not configured: Verify file exists in frontend/

---

## 🔐 Phase 2: Authentication (2 minutes)

### 2.1 GitHub OAuth Flow
1. Click "Start Analyzing" button
2. Click "GitHub" button
3. You're redirected to GitHub auth page
4. Click "Authorize" to approve access

**Expected result:**
- Redirect back to http://localhost:3000/dashboard
- Page shows: "Welcome back, [Your GitHub Name]"
- Dashboard displays your GitHub avatar
- Stats shown: "Total Reports", "Average Health Score"

✅ If yes, OAuth is working

**❌ If error:**
- "Invalid Client ID" → Check GITHUB_CLIENT_ID in backend/.env
- "Authorization not approved" → Go back to GitHub OAuth app settings
- Redirect loop → Check FRONTEND_URL and callback URL match

---

### 2.2 Session Persistence
1. Refresh the page (F5)
2. Should stay on dashboard (not redirect to login)

✅ If yes, sessions are persisted correctly

**❌ If redirected to login:**
- Token not stored: Check browser cookies (F12 → Application → Cookies)
- Token expired: Delete and re-authenticate

---

## 📊 Phase 3: Analysis Pipeline (3-5 minutes)

### 3.1 Start Analysis
1. Click "Analyze" in navigation
2. See input box with placeholder
3. Paste a public repo: `https://github.com/facebook/react`
4. Click "Start Analysis" button

**Expected:**
- Button changes to "Analyzing..." (disabled)
- Progress bar appears: 0%
- Current step: "Queued"

✅ If yes, job was queued successfully

**❌ If error:**
- "No GitHub token found" → Re-authenticate
- "Invalid URL" → Check URL format is correct
- "Rate limit exceeded" → Wait 1 hour, you get 5 analyses/hour

---

### 3.2 Progress Bar Animation
Watch the progress bar animate through stages:

```
5%   → Fetching repository metadata
20%  → Analyzing file complexity
45%  → Analyzing commit patterns
65%  → Identifying risk areas
80%  → Profiling developer behavior
95%  → Calculating health score
100% → Saving report
```

**Expected:**
- Each step takes 5-15 seconds (depending on repo size)
- Total time: 30-60 seconds
- No errors appear

✅ If yes, analysis pipeline is working

**❌ If stuck at one step:**
- Check backend logs: `Get-Content backend/logs/app.log -Tail 20`
- Verify GitHub token is valid: Try signing out + back in
- Verify Redis/DB connections in logs

---

### 3.3 Report Auto-Redirect
After 100% completion:

**Expected:**
- Auto-redirect to `/reports/[reportId]`
- Toast notification: "Analysis complete!"
- Report page loads

✅ If yes, completion handling works

**❌ If stuck at 100%:**
- Check browser console (F12) for errors
- Verify report was saved: `pnpm --filter backend prisma studio` → Reports table
- Check backend logs for save errors

---

## 📈 Phase 4: Report Page (2 minutes)

### 4.1 Report Loads
**Expected on report page:**

✅ Health Score Gauge
- Circular gauge (0-100)
- Color-coded: green (80+), blue (60+), yellow (40+), orange (20+), red (<20)
- Grade badge: A, B, C, D, or F

✅ Sub-Score Cards
- Complexity (0-100)
- Commits (0-100)
- Risk (0-100)
- Velocity (0-100)
- Each with color indicator

✅ Report Metadata
- Repo name: facebook/react
- Repo URL: clickable link to GitHub
- Analysis date: timestamp
- Bus factor: number 1-X

---

### 4.2 Report Tabs
Click each tab to verify content:

✅ **Overview Tab**
- Top complex files list
- Language breakdown pie chart

✅ **Commits Tab**
- 52-week commit heatmap (GitHub-style)
- 24×7 activity grid (day of week × hour of day)
- Commit velocity stats

✅ **Risk Tab**
- Risk areas accordion
- Severity badges: CRITICAL, HIGH, MEDIUM, LOW
- File names and reasons

✅ **Contributors Tab**
- Contributor matrix (contributors × files)
- Developer insight cards
- Ownership percentages

✅ **Raw Data Tab**
- JSON viewer (collapsible)
- Full analysis data

---

### 4.3 Report Actions
1. **Back to Reports**: Click "Back to Reports" link
   - Should go to `/reports` page

2. **Print Report**: Click "Print Report" button
   - Opens browser print dialog

3. **Delete Report**: 
   - Go to `/reports` page
   - Click delete icon on a report
   - Confirm in dialog
   - Report disappears from list

✅ If all work, report management is good

---

## 📋 Phase 5: Features Testing (5 minutes)

### 5.1 Reports List Page
1. Click "Reports" in navigation
2. See table with columns: Repo, Date, Health Score, Grade, Actions

**Expected:**
- ✅ Your analyzed report appears in list
- ✅ Grade colored: A=green, B=blue, C=yellow, D=orange, F=red
- ✅ Score displayed (e.g., "74/100")
- ✅ Sorting works (click column headers)
- ✅ Pagination if multiple reports

---

### 5.2 Search Repository Feature
1. Go to Analyze page
2. Click in the repo input field
3. Type: `facebook` (partial name)
4. See dropdown with matching repos

**Expected:**
- ✅ Typeahead suggestions appear
- ✅ Shows: repo name, stars, language, last update
- ✅ Click to select, input fills with URL
- ✅ Debounced (no excessive API calls)

---

### 5.3 Multiple Analyses
1. Analyze a different repo (e.g., `https://github.com/torvalds/linux`)
2. Monitor progress (30-60 sec)
3. Report appears
4. Go to Reports page
5. See both reports listed

**Expected:**
- ✅ Each report has unique analysis
- ✅ Different health scores
- ✅ Both cached in Redis (fast load on second visit)

---

### 5.4 Sign Out / Sign Back In
1. Click profile menu (top right)
2. Click "Sign Out"
3. Redirected to landing page
4. Click "Start Analyzing" → sign in again

**Expected:**
- ✅ Session deleted (not in database)
- ✅ Can log back in
- ✅ Previous reports still accessible (owned by user)

---

## 🔧 Phase 6: Backend Systems (Technical)

### 6.1 Database
```powershell
# Open database GUI
pnpm --filter backend prisma studio
# Opens http://localhost:5555
```

**Check tables:**
- ✅ Users: Should have your GitHub profile
- ✅ Sessions: Should have active session(s)
- ✅ AnalysisJobs: Should have COMPLETED job(s)
- ✅ Reports: Should have report(s) with data

---

### 6.2 Logs
```powershell
# View latest logs
Get-Content backend/logs/app.log -Tail 50

# Should show:
# [timestamp] [info] Backend listening on port 4000
# [timestamp] [info] Database connected
# [timestamp] [info] Redis connected
# [timestamp] [info] Analysis worker started
# ... (analysis steps) ...
# [timestamp] [info] Job completed successfully
```

---

### 6.3 Cache (Redis)
```bash
# Connect to Redis
redis-cli

# List all keys
> KEYS *
# Should see keys like:
# - "report:{reportId}" (cached reports)
# - "ratelimit:analyze:user-123" (rate limit counters)

# View cached report (example)
> GET "report:abc123def456"
# Returns full JSON report
```

---

## 📊 Summary Table

| Check | Command/Action | Expected | Status |
|-------|---|---|---|
| Backend healthy | `curl localhost:4000/health` | 200 with `{status: "ok"}` | ☐ |
| Frontend loads | Open `http://localhost:3000` | Landing page displays | ☐ |
| GitHub OAuth | Click "Start Analyzing" | Redirects to GitHub | ☐ |
| Dashboard | After OAuth | Shows welcome message | ☐ |
| Analysis runs | Paste repo URL + submit | Progress bar animates | ☐ |
| Report renders | Analysis completes | All tabs load data | ☐ |
| Reports list | Click "Reports" | Table shows reports | ☐ |
| Database | `prisma studio` | All tables have data | ☐ |
| Logs | View `backend/logs/app.log` | No ERROR entries | ☐ |
| Cache | `redis-cli KEYS *` | Reports are cached | ☐ |

---

## ✅ All Systems GO

If all checks pass ✅, your system is:
- ✅ **Frontend working** (Next.js + React)
- ✅ **Backend working** (Express + API)
- ✅ **Database working** (PostgreSQL + Prisma)
- ✅ **Cache working** (Redis + Bull)
- ✅ **Authentication working** (OAuth + Sessions)
- ✅ **Analysis engine working** (7-step pipeline)
- ✅ **Queue system working** (Job processing)
- ✅ **Visualizations working** (Report components)

---

## 🆘 If Something Failed

Check this table:

| What Failed | Check This |
|---|---|
| Backend won't start | Port 4000 in use? DB URL correct? Redis running? |
| Frontend blank page | Port 3000 in use? .env.local exists? |
| OAuth error | GitHub Client ID/Secret correct? Callback URL matches? |
| Analysis hangs | Redis connected? GitHub API rate limited? |
| Report empty | Database saved data? Analyze step completed? |
| Data not persisting | PostgreSQL connected? Migrations ran? |

**Quick fix all:**
```powershell
# Stop servers (Ctrl+C)
# Clean and rebuild
pnpm install
pnpm --filter backend prisma migrate dev --name init
# Restart
pnpm dev
```

---

## 🎉 You're Ready!

If all checks pass, your application is **production-ready for local testing**.

Next steps:
1. **Explore the codebase** — Understanding is key
2. **Test edge cases** — What if user doesn't have GitHub token?
3. **Check error handling** — Try invalid URLs, large repos, etc.
4. **Deploy to production** — Read [DEPLOYMENT.md](./DEPLOYMENT.md)

**Happy analyzing! 🧬**
