import { createHash } from "node:crypto";

export type RateLimitRule = {
  windowMs: number;
  max: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type Entry = {
  count: number;
  resetAt: number;
};

/**
 * Limitador en memoria por instancia. Se usa en local/test y como fallback si
 * Upstash no está configurado o falla la red. No coordina múltiples instancias.
 */
export function createMemoryRateLimiter(options?: { now?: () => number }) {
  const entries = new Map<string, Entry>();
  const now = options?.now ?? Date.now;

  return {
    check(key: string, rule: RateLimitRule): RateLimitResult {
      const current = now();
      const existing = entries.get(key);

      if (!existing || existing.resetAt <= current) {
        entries.set(key, { count: 1, resetAt: current + rule.windowMs });
        return {
          allowed: rule.max >= 1,
          remaining: Math.max(0, rule.max - 1),
          retryAfterSeconds: Math.ceil(rule.windowMs / 1000),
        };
      }

      if (existing.count >= rule.max) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - current) / 1000)),
        };
      }

      existing.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, rule.max - existing.count),
        retryAfterSeconds: Math.ceil((existing.resetAt - current) / 1000),
      };
    },
    size(): number {
      return entries.size;
    },
    clear(): void {
      entries.clear();
    },
  };
}

export function hashRateLimitKey(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}
