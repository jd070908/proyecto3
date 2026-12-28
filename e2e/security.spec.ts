import { expect, test } from "@playwright/test";
import { config } from "dotenv";

config({ path: ".env.local" });

const email = "e2e-owner@sesgo.test";
const password = "e2e-password-12345";

const privateValues = [
  process.env.BETTER_AUTH_SECRET,
  process.env.DATABASE_URL,
  process.env.UPSTASH_REDIS_REST_TOKEN,
].filter((value): value is string => Boolean(value && value.length >= 8));

test.describe("seguridad", () => {
  test("health no expone secretos ni detalles internos", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);

    const raw = await response.text();
    expect(raw).not.toMatch(
      /DATABASE_URL|BETTER_AUTH_SECRET|UPSTASH|postgres(?:ql)?:|password|secret/i,
    );

    const body = JSON.parse(raw) as { ok: boolean; data: Record<string, unknown> };
    expect(body.ok).toBe(true);
    expect(Object.keys(body.data).sort()).toEqual([
      "database",
      "environment",
      "service",
      "timestamp",
    ]);
  });

  test("las páginas públicas no exponen variables privadas en HTML ni JS", async ({
    request,
  }) => {
    for (const path of ["/", "/admin/login"]) {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();

      for (const secret of privateValues) {
        expect(html).not.toContain(secret);
      }
      expect(html).not.toContain("postgresql://");

      const scripts = Array.from(
        html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g),
        (match) => match[1],
      ).filter((src): src is string => Boolean(src));

      for (const src of scripts) {
        const scriptResponse = await request.get(src);
        expect(scriptResponse.status()).toBe(200);
        const js = await scriptResponse.text();
        for (const secret of privateValues) {
          expect(js).not.toContain(secret);
        }
        expect(js).not.toContain("postgresql://");
      }
    }
  });

  test("el 404 de producto no refleja el slug en el HTML", async ({ request }) => {
    const payload = "<script>alert(1)</script>";
    const response = await request.get(`/perfumes/${encodeURIComponent(payload)}`);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).not.toContain(payload);
    expect(html).not.toContain("<script>alert(1)</script>");
  });

  test("la sesión admin usa cookie HttpOnly y no es legible desde JavaScript", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    expect((await context.cookies()).some((cookie) => cookie.httpOnly)).toBe(false);

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    const cookies = await context.cookies();
    const sessionCookie = cookies.find((cookie) => cookie.name.includes("session_token"));
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie).toMatchObject({
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
    });
    expect(sessionCookie?.value.length).toBeGreaterThan(20);

    const documentCookie = await page.evaluate(() => document.cookie);
    expect(documentCookie).not.toContain("session_token");
    expect(documentCookie).not.toContain(sessionCookie?.value ?? "");
  });

  test("cart/validate aplica rate limit por IP con Retry-After", async ({ request }) => {
    const headers = {
      "Content-Type": "text/plain",
      "x-vercel-forwarded-for": "203.0.113.10",
    };

    for (let index = 0; index < 30; index += 1) {
      const response = await request.post("/api/cart/validate", {
        data: "items=[]",
        headers,
      });
      expect(response.status()).toBe(415);
    }

    const limited = await request.post("/api/cart/validate", {
      data: "items=[]",
      headers,
    });
    expect(limited.status()).toBe(429);
    expect(limited.headers()["retry-after"]).toMatch(/^\d+$/);
    expect(limited.headers()["cache-control"]).toContain("no-store");
    expect(await limited.json()).toMatchObject({
      ok: false,
      error: { code: "rate_limited" },
    });
  });

  test("health aplica rate limit por IP con Retry-After", async ({ request }) => {
    const headers = { "x-vercel-forwarded-for": "203.0.113.11" };

    for (let index = 0; index < 30; index += 1) {
      const response = await request.get("/api/health", { headers });
      expect(response.status()).toBe(200);
    }

    const limited = await request.get("/api/health", { headers });
    expect(limited.status()).toBe(429);
    expect(limited.headers()["retry-after"]).toMatch(/^\d+$/);
    expect(await limited.json()).toMatchObject({
      ok: false,
      error: { code: "rate_limited" },
    });
  });
});
