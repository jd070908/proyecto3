import { describe, expect, it } from "vitest";

import { resolveAppEnvironment } from "./app-environment";
import {
  createMemoryRateLimiter,
  extractClientIp,
  hashRateLimitKey,
} from "./rate-limit-core";

describe("entorno lógico de la API", () => {
  it("prioriza APP_ENV explícito", () => {
    expect(
      resolveAppEnvironment({
        appEnv: "staging",
        vercelEnv: "production",
        nodeEnv: "production",
      }),
    ).toBe("staging");
  });

  it("infiere desde Vercel y NODE_ENV", () => {
    expect(resolveAppEnvironment({ vercelEnv: "production" })).toBe("production");
    expect(resolveAppEnvironment({ vercelEnv: "preview" })).toBe("preview");
    expect(resolveAppEnvironment({ vercelEnv: "development" })).toBe("local");
    expect(resolveAppEnvironment({ nodeEnv: "test" })).toBe("test");
    expect(resolveAppEnvironment({ nodeEnv: "production" })).toBe("production");
    expect(resolveAppEnvironment({ nodeEnv: "development" })).toBe("local");
  });
});

describe("rate limit en memoria", () => {
  it("permite hasta el máximo y luego bloquea con retryAfter", () => {
    let now = 1_000;
    const limiter = createMemoryRateLimiter({ now: () => now });
    const rule = { windowMs: 1_000, max: 2 };

    expect(limiter.check("clave", rule)).toMatchObject({ allowed: true, remaining: 1 });
    expect(limiter.check("clave", rule)).toMatchObject({ allowed: true, remaining: 0 });
    expect(limiter.check("clave", rule)).toMatchObject({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 1,
    });

    now = 2_001;
    expect(limiter.check("clave", rule)).toMatchObject({ allowed: true, remaining: 1 });
  });

  it("separa cubetas por clave", () => {
    const limiter = createMemoryRateLimiter({ now: () => 0 });
    const rule = { windowMs: 1_000, max: 1 };

    expect(limiter.check("a", rule).allowed).toBe(true);
    expect(limiter.check("b", rule).allowed).toBe(true);
    expect(limiter.check("a", rule).allowed).toBe(false);
  });
});

describe("helpers de rate limit", () => {
  it("hashea la IP y no la expone en la clave", () => {
    const first = hashRateLimitKey("190.0.0.1");
    const second = hashRateLimitKey("190.0.0.1");

    expect(first).toBe(second);
    expect(first).toHaveLength(32);
    expect(first).not.toContain("190.0.0.1");
  });

  it("extrae la IP desde x-forwarded-for o x-real-ip", () => {
    const headers = new Headers({
      "x-forwarded-for": "190.0.0.1, 10.0.0.1",
      "x-real-ip": "10.0.0.2",
    });
    expect(extractClientIp(headers)).toBe("190.0.0.1");
    expect(extractClientIp(new Headers({ "x-real-ip": "10.0.0.2" }))).toBe("10.0.0.2");
    expect(extractClientIp(new Headers())).toBe("unknown");
  });
});
