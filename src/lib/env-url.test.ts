import { describe, expect, it } from "vitest";

import { resolveAuthBaseUrl, resolvePublicSiteUrl } from "./env-url";

describe("resolvePublicSiteUrl", () => {
  it("prioriza NEXT_PUBLIC_SITE_URL explícita", () => {
    expect(
      resolvePublicSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://sesgoperfum.com",
        VERCEL_PROJECT_PRODUCTION_URL: "proyecto.vercel.app",
      }),
    ).toBe("https://sesgoperfum.com");
  });

  it("usa el dominio de producción de Vercel si falta la variable explícita", () => {
    expect(
      resolvePublicSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
      }),
    ).toBe("https://sesgo-perfum.vercel.app");
  });

  it("en preview usa VERCEL_URL y agrega https", () => {
    expect(
      resolvePublicSiteUrl({
        VERCEL_ENV: "preview",
        VERCEL_URL: "sesgo-abc123.vercel.app",
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
      }),
    ).toBe("https://sesgo-abc123.vercel.app");
  });

  it("devuelve undefined sin variables para que aplique el default local", () => {
    expect(resolvePublicSiteUrl({})).toBeUndefined();
  });

  it("no duplica el protocolo si el host ya lo incluye", () => {
    expect(
      resolvePublicSiteUrl({
        VERCEL_PROJECT_PRODUCTION_URL: "https://sesgo-perfum.vercel.app/",
      }),
    ).toBe("https://sesgo-perfum.vercel.app");
  });

  it("ignora un localhost copiado por error a Vercel y usa el dominio de Vercel", () => {
    expect(
      resolvePublicSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      }),
    ).toBe("https://sesgo-perfum.vercel.app");
  });

  it("mantiene localhost cuando no hay dominio de Vercel (desarrollo local)", () => {
    expect(resolvePublicSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(
      "http://localhost:3000",
    );
  });

  it("sigue devolviendo una URL explícita no local en Vercel (la valida Zod)", () => {
    expect(
      resolvePublicSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
        NEXT_PUBLIC_SITE_URL: "http://example.com",
      }),
    ).toBe("http://example.com");
  });
});

describe("resolveAuthBaseUrl", () => {
  it("prioriza BETTER_AUTH_URL explícita", () => {
    expect(
      resolveAuthBaseUrl({
        BETTER_AUTH_URL: "https://auth.sesgoperfum.com",
        NEXT_PUBLIC_SITE_URL: "https://sesgoperfum.com",
      }),
    ).toBe("https://auth.sesgoperfum.com");
  });

  it("cae a la URL pública cuando BETTER_AUTH_URL falta", () => {
    expect(
      resolveAuthBaseUrl({
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
      }),
    ).toBe("https://sesgo-perfum.vercel.app");
  });

  it("acepta una URL pública ya resuelta y devuelve undefined sin datos", () => {
    expect(resolveAuthBaseUrl({}, "https://sesgoperfum.com")).toBe(
      "https://sesgoperfum.com",
    );
    expect(resolveAuthBaseUrl({})).toBeUndefined();
  });

  it("ignora BETTER_AUTH_URL localhost en Vercel y usa la URL pública https", () => {
    expect(
      resolveAuthBaseUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "sesgo-perfum.vercel.app",
        BETTER_AUTH_URL: "http://localhost:3000",
      }),
    ).toBe("https://sesgo-perfum.vercel.app");
  });
});
