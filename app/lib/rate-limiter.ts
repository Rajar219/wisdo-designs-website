/**
 * In-memory sliding-window rate limiter for server actions and public API routes.
 * Tracks requests by client identifier (e.g., client IP or composite key).
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateLimitRecord>();

// Periodic cleanup threshold
const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes
let lastCleanup = Date.now();

export function checkRateLimit(
  key: string,
  limit: number = 5,
  windowMs: number = 60 * 1000
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();

  // Clean stale keys periodically to avoid memory growth
  if (now - lastCleanup > CLEANUP_INTERVAL) {
    for (const [k, rec] of rateLimitMap.entries()) {
      rec.timestamps = rec.timestamps.filter((ts) => now - ts < windowMs);
      if (rec.timestamps.length === 0) {
        rateLimitMap.delete(k);
      }
    }
    lastCleanup = now;
  }

  const record = rateLimitMap.get(key) || { timestamps: [] };
  // Keep only timestamps within the sliding window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const retryAfterSeconds = Math.ceil((oldest + windowMs - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  record.timestamps.push(now);
  rateLimitMap.set(key, record);
  return { allowed: true };
}
