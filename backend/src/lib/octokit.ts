import { Octokit } from '@octokit/rest';

/**
 * Create an authenticated Octokit instance for a given user token.
 * Falls back to unauthenticated if no token provided (lower rate limits).
 */
export function createOctokit(token?: string): Octokit {
  return new Octokit({
    auth: token ?? undefined,
    userAgent: 'project-dna-analyzer/1.0.0',
    throttle: {
      onRateLimit: (retryAfter: number, options: { method: string; url: string }) => {
        console.warn(
          `Rate limit hit for ${options.method} ${options.url} — retrying after ${retryAfter}s`,
        );
        return true;
      },
      onSecondaryRateLimit: (_retryAfter: number, options: { method: string; url: string }) => {
        console.warn(`Secondary rate limit for ${options.method} ${options.url}`);
        return false;
      },
    },
  } as ConstructorParameters<typeof Octokit>[0]);
}
