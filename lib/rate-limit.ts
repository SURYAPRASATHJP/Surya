/**
 * Minimal in-memory, fixed-window rate limiter keyed by IP.
 *
 * LIMITATION: this state lives in the Node process's memory. On Vercel,
 * serverless functions are not guaranteed to be a single long-lived
 * instance - under concurrent/cold-start traffic each instance keeps its
 * own counters, so the effective limit can be higher than configured.
 * That's an acceptable trade-off for a single-owner portfolio contact form;
 * if abuse becomes a real problem, swap this for a shared store (e.g.
 * Supabase table or Upstash Redis) instead of scaling this module up.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** Opportunistic cleanup so `buckets` cannot grow without bound. */
function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export interface RateLimitResult {
  limited: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * @param key identifier to rate-limit on (typically an IP address)
 * @param max maximum requests allowed within the window
 * @param windowMs length of the fixed window in milliseconds
 */
export function checkRateLimit(
  key: string,
  max: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();

  // Prune on every call rather than a timer - keeps this module free of
  // background intervals, which matters in a serverless runtime.
  pruneExpired(now);

  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { limited: false, remaining: max - 1, resetAt };
  }

  if (existing.count >= max) {
    return { limited: true, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    limited: false,
    remaining: max - existing.count,
    resetAt: existing.resetAt,
  };
}

/** Test-only helper to reset all counters between test cases. */
export function __resetRateLimitForTests(): void {
  buckets.clear();
}
