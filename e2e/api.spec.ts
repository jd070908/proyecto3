import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
} from "./helpers/catalog-fixtures";

test.describe("API pública", () => {
  test("health responde ok con entorno, base y headers seguros", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);

    const headers = response.headers();
    expect(headers["cache-control"]).toContain("no-store");
    expect(headers["x-content-type-options"]).toBe("nosniff");

    const body = (await response.json()) as {
      ok: boolean;
      data: { service: string; environment: string; database: string };
    };
    expect(body.ok).toBe(true);
    expect(body.data.service).toBe("sesgo-perfum");
    expect(["local", "test", "preview", "staging", "production"]).toContain(
      body.data.environment,
    );
    expect(body.data.database).toBe("ok");
  });

  test("las respuestas incluyen headers de seguridad básicos", async ({ request }) => {
    const response = await request.get("/");
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("base-uri 'self'");
    expect(headers["content-security-policy"]).toContain("form-action 'self'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
    expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
    expect(headers["x-dns-prefetch-control"]).toBe("off");
    expect(headers["x-permitted-cross-domain-policies"]).toBe("none");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("catalog/filters devuelve opciones públicas sin stock ni datos internos", async ({
    request,
  }) => {
    const response = await request.get("/api/catalog/filters");
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");

    const body = (await response.json()) as {
      ok: boolean;
      data: {
        brands: { name: string; slug: string }[];
        families: { name: string; slug: string }[];
        priceRange: { minCents: number | null; maxCents: number | null };
      };
    };
    expect(body.ok).toBe(true);
    expect(Array.isArray(body.data.brands)).toBe(true);
    expect(Array.isArray(body.data.families)).toBe(true);
    expect(body.data.priceRange).toEqual({
      minCents: expect.any(Number),
      maxCents: expect.any(Number),
    });
    expect(JSON.stringify(body)).not.toMatch(/priceCents|stock|description/i);
  });

  test("media devuelve 404 para UUID inválido o inexistente", async ({ request }) => {
    const invalid = await request.get("/api/media/no-es-un-uuid");
    expect(invalid.status()).toBe(404);
    expect(invalid.headers()["cache-control"]).toContain("no-store");

    const missing = await request.get("/api/media/00000000-0000-4000-8000-000000000000");
    expect(missing.status()).toBe(404);
  });

  test("cart/validate valida contrato, método y errores sin filtrar detalles", async ({
    request,
  }) => {
    const getResponse = await request.get("/api/cart/validate");
    expect(getResponse.status()).toBe(405);
    expect(getResponse.headers()["allow"]).toBe("POST");
    expect(await getResponse.json()).toMatchObject({
      ok: false,
      error: { code: "method_not_allowed" },
    });

    const wrongType = await request.post("/api/cart/validate", {
      data: "items=[]",
      headers: { "Content-Type": "text/plain" },
    });
    expect(wrongType.status()).toBe(415);
    expect(await wrongType.json()).toMatchObject({
      ok: false,
      error: { code: "unsupported_media_type" },
    });

    const malformed = await request.post("/api/cart/validate", {
      data: "{",
      headers: { "Content-Type": "application/json" },
    });
    expect(malformed.status()).toBe(400);
    expect(await malformed.json()).toMatchObject({
      ok: false,
      error: { code: "validation_error" },
    });

    const empty = await request.post("/api/cart/validate", {
      data: { items: [] },
      headers: { "Content-Type": "application/json" },
    });
    expect(empty.status()).toBe(400);
    const emptyBody = (await empty.json()) as {
      ok: boolean;
      error: { code: string; fieldErrors?: Record<string, string[]> };
    };
    expect(emptyBody.ok).toBe(false);
    expect(emptyBody.error.code).toBe("validation_error");
    expect(emptyBody.error.fieldErrors?.items?.length).toBeGreaterThan(0);
    expect(empty.headers()["cache-control"]).toContain("no-store");
  });

  test("intents/whatsapp-click valida contrato y registra sin datos personales", async ({
    request,
  }) => {
    const getResponse = await request.get("/api/intents/whatsapp-click");
    expect(getResponse.status()).toBe(405);
    expect(getResponse.headers()["allow"]).toBe("POST");

    const wrongType = await request.post("/api/intents/whatsapp-click", {
      data: "{}",
      headers: { "Content-Type": "text/plain" },
    });
    expect(wrongType.status()).toBe(415);

    const malformed = await request.post("/api/intents/whatsapp-click", {
      data: "{",
      headers: { "Content-Type": "application/json" },
    });
    expect(malformed.status()).toBe(400);

    const invalid = await request.post("/api/intents/whatsapp-click", {
      data: { itemCount: 0, totalCents: -1 },
      headers: { "Content-Type": "application/json" },
    });
    expect(invalid.status()).toBe(400);
    expect(await invalid.json()).toMatchObject({
      ok: false,
      error: { code: "validation_error" },
    });

    const valid = await request.post("/api/intents/whatsapp-click", {
      data: { itemCount: 2, totalCents: 9000 },
      headers: { "Content-Type": "application/json" },
    });
    expect(valid.status()).toBe(200);
    expect(await valid.json()).toEqual({ ok: true, data: { recorded: true } });
    expect(valid.headers()["cache-control"]).toContain("no-store");
  });

  test("cart/validate devuelve ítems canónicos y rechaza borradores", async ({
    request,
  }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const published = await createTestProduct({
      brand,
      family,
      name: "API Publicado E2E",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 5 }],
    });
    const draft = await createTestProduct({
      brand,
      family,
      name: "API Borrador E2E",
      status: "draft",
    });

    try {
      const response = await request.post("/api/cart/validate", {
        data: {
          items: [
            { variantId: published.variantIds[0], quantity: 2 },
            { variantId: draft.variantIds[0], quantity: 1 },
          ],
        },
        headers: { "Content-Type": "application/json" },
      });
      expect(response.status()).toBe(200);

      const body = (await response.json()) as {
        ok: boolean;
        data: {
          items: { productName: string; quantity: number; unitPriceCents: number }[];
          rejected: { message: string }[];
          totalCents: number;
          canCheckout: boolean;
          whatsappUrl: string | null;
        };
      };
      expect(body.ok).toBe(true);
      expect(body.data.items).toHaveLength(1);
      expect(body.data.items[0]).toMatchObject({
        productName: published.name,
        quantity: 2,
        unitPriceCents: 4500,
      });
      expect(body.data.rejected).toHaveLength(1);
      expect(body.data.rejected[0]?.message).toBe("Producto no disponible.");
      expect(body.data.totalCents).toBe(9000);
      expect(body.data.canCheckout).toBe(false);
      expect(body.data.whatsappUrl).toBeNull();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [published.id, draft.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });
});
