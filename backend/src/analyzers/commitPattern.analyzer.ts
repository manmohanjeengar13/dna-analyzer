import type { GithubCommit } from 'shared';
import type { ActivityHeatmap } from 'shared';

export interface CommitPatternResult {
  commitScore: number;
  weeklyVelocity: number;
  busFactor: number;
  activityHeatmap: ActivityHeatmap;
  burnoutSignal: number;
  commitHygieneScore: number;
  gaps: string[];
}

const AFTER_HOURS_START = 20; // 8 PM
const AFTER_HOURS_END = 6;    // 6 AM

/**
 * Analyses commit history to extract patterns, velocity, hygiene, and burnout signals.
 */
export function analyzeCommitPatterns(commits: GithubCommit[]): CommitPatternResult {
  if (commits.length === 0) {
    return {
      commitScore: 0,
      weeklyVelocity: 0,
      busFactor: 1,
      activityHeatmap: { grid: buildEmptyGrid(), peakDay: 0, peakHour: 0 },
      burnoutSignal: 0,
      commitHygieneScore: 0,
      gaps: [],
    };
  }

  // Sort commits ascending by date
  const sorted = [...commits].sort(
    (a, b) => new Date(a.committedAt).getTime() - new Date(b.committedAt).getTime(),
  );

  // ── Activity heatmap [day 0–6][hour 0–23] ──────────────────────────────────
  const grid = buildEmptyGrid();
  let afterHoursCount = 0;
  let weekendCount = 0;

  for (const c of commits) {
    const d = new Date(c.committedAt);
    const hour = d.getUTCHours();
    const day = d.getUTCDay(); // 0=Sun, 6=Sat
    grid[day][hour] += 1;
    if (day === 0 || day === 6) weekendCount++;
    if (hour >= AFTER_HOURS_START || hour < AFTER_HOURS_END) afterHoursCount++;
  }

  let peakDay = 0;
  let peakHour = 0;
  let peakVal = 0;
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      if (grid[d][h] > peakVal) {
        peakVal = grid[d][h];
        peakDay = d;
        peakHour = h;
      }
    }
  }

  const burnoutSignal = Math.round(
    ((weekendCount + afterHoursCount) / (commits.length * 2)) * 100,
  );

  // ── Weekly velocity (last 12 weeks) ───────────────────────────────────────
  const twelveWeeksAgo = Date.now() - 12 * 7 * 24 * 60 * 60 * 1000;
  const recentCommits = commits.filter(
    (c) => new Date(c.committedAt).getTime() > twelveWeeksAgo,
  );
  const weeklyVelocity = Math.round(recentCommits.length / 12);

  // ── Bus factor ─────────────────────────────────────────────────────────────
  const authorCounts = new Map<string, number>();
  for (const c of commits) {
    const author = c.authorLogin ?? c.authorEmail;
    authorCounts.set(author, (authorCounts.get(author) ?? 0) + 1);
  }
  const sortedAuthors = [...authorCounts.entries()].sort((a, b) => b[1] - a[1]);
  const totalCommits = commits.length;
  let cumulative = 0;
  let busFactor = 0;
  for (const [, count] of sortedAuthors) {
    cumulative += count;
    busFactor++;
    if (cumulative / totalCommits >= 0.8) break;
  }

  // ── Commit hygiene ─────────────────────────────────────────────────────────
  const badMessages = commits.filter((c) => c.message.trim().length < 10).length;
  const commitHygieneScore = Math.round(
    Math.max(0, 100 - (badMessages / commits.length) * 100),
  );

  // ── Gaps > 30 days ─────────────────────────────────────────────────────────
  const gaps: string[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].committedAt).getTime();
    const curr = new Date(sorted[i].committedAt).getTime();
    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diffDays > 30) {
      gaps.push(
        `${Math.round(diffDays)}-day gap between ${sorted[i - 1].committedAt.slice(0, 10)} and ${sorted[i].committedAt.slice(0, 10)}`,
      );
    }
  }

  // ── Composite commit score ─────────────────────────────────────────────────
  const velocityScore = Math.min(100, weeklyVelocity * 10);
  const burnoutPenalty = Math.min(30, burnoutSignal * 0.3);
  const gapPenalty = Math.min(20, gaps.length * 5);
  const commitScore = Math.round(
    Math.max(
      0,
      velocityScore * 0.4 + commitHygieneScore * 0.4 - burnoutPenalty - gapPenalty,
    ),
  );

  return {
    commitScore,
    weeklyVelocity,
    busFactor,
    activityHeatmap: { grid, peakDay, peakHour },
    burnoutSignal,
    commitHygieneScore,
    gaps,
  };
}

function buildEmptyGrid(): number[][] {
  return Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
}
