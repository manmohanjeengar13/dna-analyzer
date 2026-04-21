/**
 * Basic repository metadata from GitHub API.
 */
export interface GithubRepo {
    id: number;
    name: string;
    fullName: string;
    url: string;
    description: string | null;
    language: string | null;
    stars: number;
    forks: number;
    size: number;
    defaultBranch: string;
    createdAt: string;
    pushedAt: string;
    isPrivate: boolean;
}
/**
 * Single commit record returned from /repos/.../commits.
 */
export interface GithubCommit {
    sha: string;
    message: string;
    authorLogin: string | null;
    authorEmail: string;
    authorName: string;
    committedAt: string;
    additions: number;
    deletions: number;
    changedFiles: number;
}
/**
 * Contributor summary from /repos/.../contributors.
 */
export interface GithubContributor {
    login: string;
    avatarUrl: string;
    contributions: number;
    htmlUrl: string;
}
/**
 * Single entry from the recursive git tree.
 */
export interface GithubTreeEntry {
    path: string;
    type: 'blob' | 'tree';
    size?: number;
    sha: string;
}
/**
 * Full recursive tree response.
 */
export interface GithubTree {
    sha: string;
    truncated: boolean;
    tree: GithubTreeEntry[];
}
//# sourceMappingURL=github.d.ts.map