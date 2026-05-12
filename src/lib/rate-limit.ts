const buckets = new Map<string, number[]>();

/** Simple in-memory limiter (per server instance). Replace with Redis for production scale. */
export function rateLimitAllow(
  key: string,
  max: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const prev = buckets.get(key) ?? [];
  const fresh = prev.filter((t) => now - t < windowMs);
  if (fresh.length >= max) {
    buckets.set(key, fresh);
    return false;
  }
  fresh.push(now);
  buckets.set(key, fresh);
  return true;
}
