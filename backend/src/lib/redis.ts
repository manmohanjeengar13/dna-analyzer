import Redis, { type RedisOptions } from 'ioredis';
import { logger } from './logger';

function getRedisUrl(): string {
  const value = process.env.REDIS_URL;
  if (!value) {
    throw new Error('REDIS_URL is not set');
  }
  return value;
}

function baseRedisOptions(overrides: RedisOptions = {}): RedisOptions {
  return {
    enableReadyCheck: false,
    lazyConnect: true,
    ...overrides,
  };
}

export function createRedisClient(overrides: RedisOptions = {}): Redis {
  return new Redis(getRedisUrl(), baseRedisOptions(overrides));
}

/** Singleton ioredis client for app caching and rate limiting. */
export const redis = createRedisClient({
  maxRetriesPerRequest: 3,
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err) => logger.error('Redis error', { err: err.stack ?? err.message }));

/**
 * Set a JSON value in Redis with an optional TTL (seconds).
 */
export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds?: number,
): Promise<void> {
  const serialized = JSON.stringify(value);
  if (ttlSeconds) {
    await redis.set(key, serialized, 'EX', ttlSeconds);
  } else {
    await redis.set(key, serialized);
  }
}

/**
 * Get and deserialize a cached JSON value. Returns null on miss.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const raw = await redis.get(key);
  if (!raw) return null;
  return JSON.parse(raw) as T;
}

/**
 * Delete a cache key.
 */
export async function cacheDel(key: string): Promise<void> {
  await redis.del(key);
}
