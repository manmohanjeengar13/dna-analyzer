import { Request, Response, NextFunction } from 'express';
import { redis } from '../lib/redis';
import { logger } from '../lib/logger';

/**
 * Creates a Redis-backed sliding window rate limiter middleware.
 *
 * @param keyFn     Function that derives the rate limit key from the request.
 * @param limit     Maximum number of requests allowed in the window.
 * @param windowSec Window size in seconds.
 */
export function createRateLimit(
  keyFn: (req: Request) => string,
  limit: number,
  windowSec: number,
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const key = `ratelimit:${keyFn(req)}`;
      const now = Date.now();
      const windowMs = windowSec * 1000;

      // Remove entries older than the current window
      await redis.zremrangebyscore(key, 0, now - windowMs);

      const count = await redis.zcard(key);

      if (count >= limit) {
        const oldest = await redis.zrange(key, 0, 0, 'WITHSCORES');
        const oldestTs = oldest[1] ? parseInt(oldest[1], 10) : now;
        const retryAfter = Math.ceil((oldestTs + windowMs - now) / 1000);

        res.setHeader('Retry-After', retryAfter);
        res.status(429).json({
          data: null,
          error: `Rate limit exceeded. Retry after ${retryAfter}s.`,
        });
        return;
      }

      await redis.zadd(key, now, `${now}-${Math.random()}`);
      await redis.expire(key, windowSec);

      next();
    } catch (err) {
      // On Redis failure, allow the request through to avoid hard outage
      logger.warn('Rate limit Redis error — allowing request through', { err });
      next();
    }
  };
}
