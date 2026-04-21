import { createOctokit } from '../lib/octokit';
import type {
  GithubRepo,
  GithubCommit,
  GithubContributor,
  GithubTree,
} from 'shared';

/**
 * Fetch basic metadata about a repository.
 */
export async function getRepoMetadata(
  owner: string,
  repo: string,
  token?: string,
): Promise<GithubRepo> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.get({ owner, repo });
  return {
    id: data.id,
    name: data.name,
    fullName: data.full_name,
    url: data.html_url,
    description: data.description,
    language: data.language ?? null,
    stars: data.stargazers_count,
    forks: data.forks_count,
    size: data.size,
    defaultBranch: data.default_branch,
    createdAt: data.created_at ?? '',
    pushedAt: data.pushed_at ?? '',
    isPrivate: data.private,
  };
}

/**
 * Fetch language bytes breakdown for a repository.
 */
export async function getLanguages(
  owner: string,
  repo: string,
  token?: string,
): Promise<Record<string, number>> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.listLanguages({ owner, repo });
  return data as Record<string, number>;
}

/**
 * Fetch the last N commits (up to 500) from the default branch.
 * Paginates automatically.
 */
export async function getCommits(
  owner: string,
  repo: string,
  maxCommits = 500,
  token?: string,
): Promise<GithubCommit[]> {
  const octokit = createOctokit(token);
  const commits: GithubCommit[] = [];
  const perPage = 100;
  let page = 1;

  while (commits.length < maxCommits) {
    const { data } = await octokit.repos.listCommits({
      owner,
      repo,
      per_page: perPage,
      page,
    });

    if (data.length === 0) break;

    for (const c of data) {
      commits.push({
        sha: c.sha,
        message: c.commit.message,
        authorLogin: c.author?.login ?? null,
        authorEmail: c.commit.author?.email ?? '',
        authorName: c.commit.author?.name ?? '',
        committedAt: c.commit.author?.date ?? '',
        additions: 0, // stats not included in list endpoint
        deletions: 0,
        changedFiles: 0,
      });
    }

    if (data.length < perPage) break;
    page++;
  }

  return commits.slice(0, maxCommits);
}

/**
 * Fetch the recursive file tree for a given ref (branch SHA or name).
 */
export async function getFileTree(
  owner: string,
  repo: string,
  treeSha: string,
  token?: string,
): Promise<GithubTree> {
  const octokit = createOctokit(token);
  const { data } = await octokit.git.getTree({
    owner,
    repo,
    tree_sha: treeSha,
    recursive: '1',
  });

  return {
    sha: data.sha,
    truncated: data.truncated,
    tree: (data.tree ?? []).map((entry) => ({
      path: entry.path ?? '',
      type: (entry.type ?? 'blob') as 'blob' | 'tree',
      size: entry.size,
      sha: entry.sha ?? '',
    })),
  };
}

/**
 * Fetch top contributors for a repository (first 100).
 */
export async function getContributors(
  owner: string,
  repo: string,
  token?: string,
): Promise<GithubContributor[]> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.listContributors({
    owner,
    repo,
    per_page: 100,
    anon: '0',
  });

  return (data as Array<{
    login?: string;
    avatar_url?: string;
    contributions: number;
    html_url?: string;
  }>)
    .filter((c) => c.login)
    .map((c) => ({
      login: c.login!,
      avatarUrl: c.avatar_url ?? '',
      contributions: c.contributions,
      htmlUrl: c.html_url ?? '',
    }));
}

/**
 * Search repositories belonging to a specific GitHub user.
 */
export async function searchUserRepos(
  query: string,
  userLogin: string,
  token?: string,
): Promise<GithubRepo[]> {
  const octokit = createOctokit(token);
  const { data } = await octokit.search.repos({
    q: `${query} user:${userLogin}`,
    per_page: 10,
    sort: 'updated',
  });

  return data.items.map((item) => ({
    id: item.id,
    name: item.name,
    fullName: item.full_name,
    url: item.html_url,
    description: item.description ?? null,
    language: item.language ?? null,
    stars: item.stargazers_count ?? 0,
    forks: item.forks_count ?? 0,
    size: item.size ?? 0,
    defaultBranch: item.default_branch ?? 'main',
    createdAt: item.created_at ?? '',
    pushedAt: item.pushed_at ?? '',
    isPrivate: item.private,
  }));
}
