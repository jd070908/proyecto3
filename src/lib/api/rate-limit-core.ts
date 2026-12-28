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

const DEFAULT_MAX_ENTRIES = 10_000;
const IP_CANDIDATE_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;

/**
 * Limitador en memoria por instancia. Se usa en local/test y como fallback si
 * Upstash no está configurado o falla la red. No coordina múltiples instancias.
 * Tiene un tope de claves y purga entradas vencidas para evitar crecimiento
 * ilimitado de memoria ante tráfico con muchas IPs.
 */
export function createMemoryRateLimiter(options?: {
  now?: () => number;
  maxEntries?: number;
}) {
  const entries = new Map<string, Entry>();
  const now = options?.now ?? Date.now;
  const maxEntries = Math.max(1, Math.floor(options?.maxEntries ?? DEFAULT_MAX_ENTRIES));

  function prune(current: number) {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= current) {
        entries.delete(key);
      }
    }

    while (entries.size >= maxEntries) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey === undefined) break;
      entries.delete(oldestKey);
    }
  }

  return {
    check(key: string, rule: RateLimitRule): RateLimitResult {
      const current = now();
      const existing = entries.get(key);

      if (!existing || existing.resetAt <= current) {
        if (existing) entries.delete(key);
        if (entries.size >= maxEntries) {
          prune(current);
        }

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

function extractHeaderIp(value: string | null): string | null {
  const candidate = value?.split(",")[0]?.trim();
  if (!candidate || !IP_CANDIDATE_PATTERN.test(candidate)) {
    return null;
  }
  return candidate;
}

/**
 * En Vercel, `x-vercel-forwarded-for`, `x-real-ip` y `x-forwarded-for` son
 * escritos por la plataforma y no deben reenviarse desde el cliente. Se
 * priorizan los encabezados administrados por la plataforma y se valida que el
 * valor tenga forma de IP antes de hashearlo.
 */
export function extractClientIp(headers: Headers): string {
  const candidates = [
    headers.get("x-vercel-forwarded-for"),
    headers.get("x-real-ip"),
    headers.get("x-forwarded-for"),
  ];

  for (const candidate of candidates) {
    const ip = extractHeaderIp(candidate);
    if (ip) return ip;
  }

  return "unknown";
}
