import { getUpstashConfig } from "./environment";
import {
  createMemoryRateLimiter,
  hashRateLimitKey,
  type RateLimitResult,
  type RateLimitRule,
} from "./rate-limit-core";

export {
  createMemoryRateLimiter,
  extractClientIp,
  hashRateLimitKey,
  type RateLimitResult,
  type RateLimitRule,
} from "./rate-limit-core";

const memoryLimiter = createMemoryRateLimiter();

type UpstashPipelineResponse = { result?: unknown; error?: string }[];

async function checkUpstash(
  config: { url: string; token: string },
  key: string,
  rule: RateLimitRule,
): Promise<RateLimitResult | null> {
  const windowSeconds = Math.max(1, Math.ceil(rule.windowMs / 1000));

  try {
    const response = await fetch(`${config.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["SET", key, "0", "EX", String(windowSeconds), "NX"],
        ["INCR", key],
        ["TTL", key],
      ]),
      signal: AbortSignal.timeout(1500),
    });

    if (!response.ok) {
      return null;
    }

    const results = (await response.json()) as UpstashPipelineResponse;
    const count = Number(results[1]?.result);
    const ttl = Number(results[2]?.result);

    if (!Number.isFinite(count) || count < 1) {
      return null;
    }

    return {
      allowed: count <= rule.max,
      remaining: Math.max(0, rule.max - count),
      retryAfterSeconds: Number.isFinite(ttl) && ttl > 0 ? Math.ceil(ttl) : windowSeconds,
    };
  } catch {
    return null;
  }
}

/**
 * Aplica rate limit usando Upstash REST si está configurado y, si falla o no
 * existe, cae al limitador en memoria. El cliente siempre recibe una decisión.
 */
export async function consumeRateLimit(input: {
  bucket: string;
  clientIp: string;
  rule?: RateLimitRule;
}): Promise<RateLimitResult> {
  const rule = input.rule ?? { windowMs: 60_000, max: 30 };
  const key = `rl:${input.bucket}:${hashRateLimitKey(input.clientIp)}`;
  const config = getUpstashConfig();

  if (config) {
    const result = await checkUpstash(config, key, rule);
    if (result) {
      return result;
    }
  }

  return memoryLimiter.check(key, rule);
}

/** Solo para tests unitarios del fallback en memoria. */
export function clearMemoryRateLimiter(): void {
  memoryLimiter.clear();
}
