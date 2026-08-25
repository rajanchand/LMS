import { getRedis } from '@/lib/redis';

type WindowEntry = number[];
const memoryStore = new Map<string, WindowEntry>();

function rateLimitMemory(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (memoryStore.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= limit) {
    memoryStore.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  memoryStore.set(key, timestamps);
  return true;
}

/**
 * Sliding-window rate limiter.
 * Uses Redis when REDIS_URL is set (multi-instance safe); falls back to in-memory.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const redis = getRedis();
  if (!redis) {
    return rateLimitMemory(key, limit, windowMs);
  }

  try {
    if (redis.status !== 'ready' && redis.status !== 'connecting') {
      await redis.connect();
    }

    const redisKey = `rl:${key}`;
    const now = Date.now();
    const windowStart = now - windowMs;
    const pipeline = redis.pipeline();
    pipeline.zremrangebyscore(redisKey, 0, windowStart);
    pipeline.zadd(redisKey, now, `${now}:${Math.random()}`);
    pipeline.zcard(redisKey);
    pipeline.pexpire(redisKey, windowMs);
    const results = await pipeline.exec();
    const count = Number(results?.[2]?.[1] ?? 0);
    return count <= limit;
  } catch (err) {
    console.error('[rate-limit] redis failed, falling back to memory', err);
    return rateLimitMemory(key, limit, windowMs);
  }
}

/** Login: 10 attempts per email per 15 minutes. */
export async function rateLimitLogin(email: string): Promise<boolean> {
  const normalized = email.toLowerCase().trim();
  return rateLimit(`login:${normalized}`, 10, 15 * 60 * 1000);
}

/** Password reset request: 5 per email per hour. */
export async function rateLimitPasswordReset(email: string): Promise<boolean> {
  const normalized = email.toLowerCase().trim();
  return rateLimit(`pwreset:${normalized}`, 5, 60 * 60 * 1000);
}
