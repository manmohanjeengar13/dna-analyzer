import { Request, Response, NextFunction } from 'express';
import { upsertGithubUser, deleteSession } from '../services/auth.service';
import { logger } from '../lib/logger';

/**
 * POST /auth/github/callback
 * Handles GitHub OAuth callback, upserts user, creates session.
 */
export async function githubCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { githubLogin, email, name, avatarUrl, githubToken } = req.body as {
      githubLogin: string;
      email: string;
      name: string;
      avatarUrl: string;
      githubToken: string;
    };

    const { user, sessionToken } = await upsertGithubUser({ githubLogin, email, name, avatarUrl, githubToken });

    // Never return the encrypted token
    const { githubToken: _token, ...safeUser } = user;

    res.status(200).json({
      data: { token: sessionToken, user: safeUser },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /auth/me
 * Returns the currently authenticated user.
 */
export async function getMe(req: Request, res: Response): Promise<void> {
  const { githubToken: _token, ...safeUser } = req.user!;
  res.json({ data: safeUser, error: null });
}

/**
 * POST /auth/logout
 * Invalidates the current session.
 */
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.headers.authorization?.slice(7) ?? '';
    await deleteSession(token);
    res.json({ data: { loggedOut: true }, error: null });
  } catch (err) {
    next(err);
  }
}
