const stores = new Set();

/**
 * Creates a configurable fixed-window rate limiter middleware.
 * Uses in-memory counters scoped by client IP (suitable for single-instance MVP).
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 60,
  message = "Too many requests. Please try again later.",
  keyPrefix = "global",
} = {}) {
  const hits = new Map();
  stores.add(hits);

  return (req, res, next) => {
    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${clientIp}`;

    // Periodically prune expired entries to keep memory bounded
    if (hits.size > 1000) {
      for (const [entryKey, entry] of hits.entries()) {
        if (entry.resetAt <= now) {
          hits.delete(entryKey);
        }
      }
    }

    let record = hits.get(key);
    if (!record || record.resetAt <= now) {
      record = { count: 0, resetAt: now + windowMs };
      hits.set(key, record);
    }

    record.count += 1;
    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetAt - now) / 1000);

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(resetSeconds));

    if (record.count > max) {
      res.setHeader("Retry-After", String(Math.max(1, resetSeconds)));
      return res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        message,
        correlationId: req.correlationId,
      });
    }

    next();
  };
}

/**
 * Clears all rate-limit stores (used in automated tests).
 */
export function resetAllRateLimiters() {
  for (const store of stores) {
    store.clear();
  }
}
