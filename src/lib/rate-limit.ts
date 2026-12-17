/**
 * Small in-memory rate limiter for public / sensitive API routes.
 * Best-effort per server instance; prevents casual abuse and brute force.
 */
type Bucket = { count: number; reset: number };

const globalForRate = globalThis as unknown as {
  __gotapRateBuckets?: Map<string, Bucket>;
};

function store(): Map<string, Bucket> {
  if (!globalForRate.__gotapRateBuckets) {
    globalForRate.__gotapRateBuckets = new Map();
  }
  return globalForRate.__gotapRateBuckets;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export function checkRateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const map = store();
  const key = `${scope}:${clientIp(request)}`;
  const current = map.get(key);

  if (!current || current.reset <= now) {
    map.set(key, { count: 1, reset: now + windowMs });
    if (map.size > 5000) {
      for (const [k, v] of map) {
        if (v.reset <= now) map.delete(k);
      }
    }
    return { allowed: true, retryAfter: 0 };
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfter: Math.ceil((current.reset - now) / 1000) };
  }

  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export function rateLimitResponse(retryAfter: number) {
  return {
    error: "Too many requests, please try again later.",
    retryAfter,
  };
}
