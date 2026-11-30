interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  /** Bounds memory, so rotating addresses cannot exhaust the process. */
  maxKeys?: number;
  now?: () => number;
}

/**
 * Sliding-window limiter held in memory. Each serverless instance keeps its own counts, so this
 * slows abuse down rather than enforcing an exact global quota. That would need a shared store.
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000, now = Date.now }: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  return {
    /** Records an attempt. Returns 0 when allowed, otherwise the seconds to wait. */
    take(key: string): number {
      const time = now();
      const recent = (hits.get(key) ?? []).filter((hit) => time - hit < windowMs);
      const oldest = recent[0];
      if (recent.length >= limit && oldest !== undefined) {
        hits.set(key, recent);
        return Math.max(1, Math.ceil((oldest + windowMs - time) / 1000));
      }
      recent.push(time);
      hits.delete(key);
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        const stalest = hits.keys().next().value;
        if (stalest !== undefined) hits.delete(stalest);
      }
      return 0;
    },
  };
}
