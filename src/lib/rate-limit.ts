type WindowEntry = number[];

const store = new Map<string, WindowEntry>();

/**
 * In-memory sliding-window rate limiter.
 * Returns true if the request is allowed, false if rate-limited.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (store.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= limit) {
    store.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return true;
}

/** Login: 10 attempts per email per 15 minutes. */
export function rateLimitLogin(email: string): boolean {
  const normalized = email.toLowerCase().trim();
  return rateLimit(`login:${normalized}`, 10, 15 * 60 * 1000);
}
