interface RateEntry {
  timestamps: number[];
}

const globalForRate = globalThis as unknown as { __ilmjoyRateMap?: Map<string, RateEntry> };
const rateMap = globalForRate.__ilmjoyRateMap ?? new Map<string, RateEntry>();
globalForRate.__ilmjoyRateMap = rateMap;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkSlidingRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): RateLimitResult {
  const existing = rateMap.get(bucketKey) ?? { timestamps: [] };
  const cutoff = nowMs - windowMs;
  const fresh = existing.timestamps.filter((ts) => ts > cutoff);

  if (fresh.length >= maxRequests) {
    const oldest = fresh[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    rateMap.set(bucketKey, { timestamps: fresh });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  fresh.push(nowMs);
  rateMap.set(bucketKey, { timestamps: fresh });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - fresh.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitsForTest(): void {
  rateMap.clear();
}
