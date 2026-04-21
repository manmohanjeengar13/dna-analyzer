import type { GithubCommit, GithubContributor, ContributorInsight } from 'shared';

export interface DeveloperBehaviorResult {
  contributorInsights: ContributorInsight[];
  teamHealthSignals: string[];
}

const GHOST_THRESHOLD_DAYS = 90;

/**
 * Profiles each contributor's activity, ownership, churn, and ghost status.
 */
export function analyzeDeveloperBehavior(
  commits: GithubCommit[],
  contributors: GithubContributor[],
): DeveloperBehaviorResult {
  const totalCommits = commits.length;
  if (totalCommits === 0 || contributors.length === 0) {
    return { contributorInsights: [], teamHealthSignals: ['No contributors found'] };
  }

  // Build per-author commit lists
  const authorCommits = new Map<string, GithubCommit[]>();
  for (const commit of commits) {
    const key = commit.authorLogin ?? commit.authorEmail;
    const existing = authorCommits.get(key) ?? [];
    existing.push(commit);
    authorCommits.set(key, existing);
  }

  const now = Date.now();

  const contributorInsights: ContributorInsight[] = contributors
    .slice(0, 10)
    .map((contributor) => {
      const authorKey = contributor.login;
      const authorCommitList = authorCommits.get(authorKey) ?? [];
      const commitCount = authorCommitList.length;

      const lastCommit = authorCommitList
        .map((c) => new Date(c.committedAt).getTime())
        .sort((a, b) => b - a)[0];

      const daysSinceLast = lastCommit
        ? (now - lastCommit) / (1000 * 60 * 60 * 24)
        : Infinity;

      // Rough churn from commit stats (additions/deletions often 0 in list endpoint)
      const linesAdded = authorCommitList.reduce((s, c) => s + c.additions, 0);
      const linesDeleted = authorCommitList.reduce((s, c) => s + c.deletions, 0);
      const churnRatio = linesAdded > 0 ? linesDeleted / linesAdded : 0;

      return {
        login: contributor.login,
        avatarUrl: contributor.avatarUrl,
        commitCount,
        linesAdded,
        linesDeleted,
        churnRatio: Math.round(churnRatio * 100) / 100,
        lastActiveAt: lastCommit
          ? new Date(lastCommit).toISOString()
          : new Date(0).toISOString(),
        isGhost: daysSinceLast > GHOST_THRESHOLD_DAYS,
        ownershipPercent: Math.round((commitCount / totalCommits) * 10000) / 100,
      };
    });

  // ── Team health signals ────────────────────────────────────────────────────
  const teamHealthSignals: string[] = [];

  const ghosts = contributorInsights.filter((c) => c.isGhost);
  if (ghosts.length > 0) {
    teamHealthSignals.push(
      `${ghosts.length} ghost contributor(s) — inactive for 90+ days: ${ghosts.map((g) => g.login).join(', ')}`,
    );
  }

  const top = contributorInsights[0];
  if (top && top.ownershipPercent > 70) {
    teamHealthSignals.push(
      `High bus-factor risk — ${top.login} owns ${top.ownershipPercent}% of commits`,
    );
  }

  const highChurn = contributorInsights.filter((c) => c.churnRatio > 1.5);
  if (highChurn.length > 0) {
    teamHealthSignals.push(
      `High churn ratio detected for: ${highChurn.map((c) => c.login).join(', ')}`,
    );
  }

  return { contributorInsights, teamHealthSignals };
}
