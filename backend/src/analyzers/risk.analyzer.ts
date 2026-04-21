import type { GithubCommit, GithubTree, RiskArea, RiskSeverity } from 'shared';

export interface RiskResult {
  riskScore: number;
  riskAreas: RiskArea[];
}

const TODO_PATTERN = /\b(TODO|FIXME|HACK|XXX)\b/i;
const STALE_THRESHOLD_DAYS = 90;

/**
 * Identifies risk areas in a repository based on churn, ownership concentration,
 * missing lockfiles, TODO density, and staleness.
 */
export function analyzeRisk(
  commits: GithubCommit[],
  tree: GithubTree,
): RiskResult {
  const riskAreas: RiskArea[] = [];
  let riskScore = 0;

  const totalCommits = commits.length;
  if (totalCommits === 0) {
    return { riskScore: 100, riskAreas: [{ file: 'repository', severity: 'CRITICAL', reason: 'No commits found', metric: '0 commits' }] };
  }

  // ── High-churn files (appear in >30% of commits) ──────────────────────────
  // We approximate churn from commit messages mentioning filenames
  const fileChangeCounts = new Map<string, number>();
  for (const commit of commits) {
    // Count each unique file path mentioned in commit messages (heuristic)
    const words = commit.message.split(/\s+/);
    for (const word of words) {
      if (word.includes('/') && word.includes('.')) {
        fileChangeCounts.set(word, (fileChangeCounts.get(word) ?? 0) + 1);
      }
    }
  }

  const highChurnThreshold = totalCommits * 0.3;
  for (const [file, count] of fileChangeCounts) {
    if (count >= highChurnThreshold) {
      const severity: RiskSeverity = count / totalCommits > 0.5 ? 'HIGH' : 'MEDIUM';
      riskAreas.push({
        file,
        severity,
        reason: 'High-churn file — appears in many commits, may be fragile',
        metric: `${Math.round((count / totalCommits) * 100)}% of commits`,
      });
      riskScore += severity === 'HIGH' ? 15 : 8;
    }
  }

  // ── TODO/FIXME density in commit messages ─────────────────────────────────
  const todoCommits = commits.filter((c) => TODO_PATTERN.test(c.message));
  if (todoCommits.length > 0) {
    const ratio = todoCommits.length / totalCommits;
    const severity: RiskSeverity = ratio > 0.2 ? 'HIGH' : ratio > 0.1 ? 'MEDIUM' : 'LOW';
    riskAreas.push({
      file: 'commit history',
      severity,
      reason: 'High TODO/FIXME/HACK density in commit messages',
      metric: `${todoCommits.length} commits (${Math.round(ratio * 100)}%)`,
    });
    riskScore += severity === 'HIGH' ? 15 : severity === 'MEDIUM' ? 8 : 3;
  }

  // ── Missing lockfile ───────────────────────────────────────────────────────
  const filePaths = tree.tree.map((e) => e.path);
  const hasPackageJson = filePaths.some((p) => p === 'package.json');
  const hasLockfile = filePaths.some(
    (p) => p === 'package-lock.json' || p === 'yarn.lock' || p === 'pnpm-lock.yaml',
  );
  if (hasPackageJson && !hasLockfile) {
    riskAreas.push({
      file: 'package.json',
      severity: 'HIGH',
      reason: 'No lockfile found — dependency versions are non-deterministic',
      metric: 'Missing package-lock.json / yarn.lock / pnpm-lock.yaml',
    });
    riskScore += 20;
  }

  // ── Staleness ─────────────────────────────────────────────────────────────
  const lastCommitDate = commits
    .map((c) => new Date(c.committedAt).getTime())
    .sort((a, b) => b - a)[0];
  const daysSinceLast = (Date.now() - lastCommitDate) / (1000 * 60 * 60 * 24);
  if (daysSinceLast > STALE_THRESHOLD_DAYS) {
    const severity: RiskSeverity = daysSinceLast > 365 ? 'CRITICAL' : 'HIGH';
    riskAreas.push({
      file: 'repository',
      severity,
      reason: 'Repository appears stale — no recent commits',
      metric: `${Math.round(daysSinceLast)} days since last commit`,
    });
    riskScore += severity === 'CRITICAL' ? 25 : 15;
  }

  return {
    riskScore: Math.min(100, riskScore),
    riskAreas,
  };
}
