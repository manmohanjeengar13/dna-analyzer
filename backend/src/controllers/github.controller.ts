import { Request, Response, NextFunction } from 'express';
import { searchUserRepos } from '../services/github.service';
import { getDecryptedGithubToken } from '../services/auth.service';

/**
 * GET /github/search?q=term
 * Searches repositories belonging to the authenticated GitHub user.
 */
export async function searchRepos(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      res.json({ data: [], error: null });
      return;
    }

    const user = req.user!;
    const token = getDecryptedGithubToken(user) ?? undefined;
    const login = user.githubLogin ?? '';

    const repos = await searchUserRepos(q, login, token);
    res.json({ data: repos, error: null });
  } catch (err) {
    next(err);
  }
}
