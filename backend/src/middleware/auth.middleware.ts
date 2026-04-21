import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';

/**
 * Verifies the Bearer session token and attaches req.user.
 * Returns 401 if the token is missing, invalid, or expired.
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ data: null, error: 'Missing or invalid Authorization header' });
      return;
    }

    const token = authHeader.slice(7);

    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session) {
      res.status(401).json({ data: null, error: 'Invalid session token' });
      return;
    }

    if (session.expiresAt < new Date()) {
      await prisma.session.delete({ where: { id: session.id } });
      res.status(401).json({ data: null, error: 'Session expired' });
      return;
    }

    req.user = session.user;
    next();
  } catch (err) {
    logger.error('Auth middleware error', { err });
    res.status(500).json({ data: null, error: 'Authentication check failed' });
  }
}
