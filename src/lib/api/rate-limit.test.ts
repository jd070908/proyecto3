import { describe, expect, it } from "vitest";

import { canDisableAuthRateLimit, resolveAppEnvironment } from "./app-environment";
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

  it("solo permite desactivar el rate limit de auth en entorno test", () => {
    expect(
      canDisableAuthRateLimit({
        appEnv: "test",
        e2eFlag: "1",
      }),
    ).toBe(true);
    expect(
      canDisableAuthRateLimit({
        appEnv: "production",
        e2eFlag: "1",
      }),
    ).toBe(false);
    expect(
      canDisableAuthRateLimit({
        nodeEnv: "production",
        e2eFlag: "1",
      }),
    ).toBe(false);
    expect(
      canDisableAuthRateLimit({
        appEnv: "test",
        e2eFlag: "0",
      }),
    ).toBe(false);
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

  it("limita la cantidad de claves en memoria y purga las vencidas", () => {
    let now = 0;
    const limiter = createMemoryRateLimiter({ now: () => now, maxEntries: 2 });
    const rule = { windowMs: 1_000, max: 5 };

    limiter.check("a", rule);
    limiter.check("b", rule);
    limiter.check("c", rule);
    expect(limiter.size()).toBe(2);

    now = 2_000;
    limiter.check("d", rule);
    limiter.check("e", rule);
    expect(limiter.size()).toBe(2);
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

  it("extrae la IP priorizando encabezados de plataforma", () => {
    const headers = new Headers({
      "x-vercel-forwarded-for": "203.0.113.5, 10.0.0.1",
      "x-real-ip": "198.51.100.7",
      "x-forwarded-for": "190.0.0.1, 10.0.0.1",
    });
    expect(extractClientIp(headers)).toBe("203.0.113.5");
    expect(
      extractClientIp(
        new Headers({
          "x-real-ip": "198.51.100.7",
          "x-forwarded-for": "190.0.0.1",
        }),
      ),
    ).toBe("198.51.100.7");
    expect(
      extractClientIp(new Headers({ "x-forwarded-for": "190.0.0.1, 10.0.0.1" })),
    ).toBe("190.0.0.1");
    expect(extractClientIp(new Headers({ "x-real-ip": "no-es-una-ip" }))).toBe("unknown");
    expect(extractClientIp(new Headers())).toBe("unknown");
  });
});
