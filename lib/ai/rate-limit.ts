const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const globalForRateLimit = globalThis as unknown as {
  aiRateLimitStore?: Map<string, number[]>;
};

const rateLimitStore =
  globalForRateLimit.aiRateLimitStore ?? new Map<string, number[]>();

if (!globalForRateLimit.aiRateLimitStore) {
  globalForRateLimit.aiRateLimitStore = rateLimitStore;
}

/**
 * Enforces a per-user sliding-window rate limit across AI endpoints.
 */
export function checkUserRateLimit(userId: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitStore.get(userId) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(userId, timestamps);
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  rateLimitStore.set(userId, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

