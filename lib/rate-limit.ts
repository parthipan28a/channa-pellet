/**
 * Lightweight fixed-window in-memory rate limiter.
 *
 * Works per server instance, which is sufficient to stop casual abuse and
 * credential stuffing bursts. For multi-instance / global limits, swap the
 * backing store with a shared Redis/Upstash implementation.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

declare global {
  var __rateLimitStore: Map<string, Bucket> | undefined;
}

const store: Map<string, Bucket> = globalThis.__rateLimitStore ?? new Map<string, Bucket>();
if (!globalThis.__rateLimitStore) {
  globalThis.__rateLimitStore = store;
}

let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < 60_000 && store.size < 5000) return;
  lastSweep = now;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    ok: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: 0,
  };
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Clear the limiter (used by tests). */
export function resetRateLimitStore() {
  store.clear();
  lastSweep = 0;
}
