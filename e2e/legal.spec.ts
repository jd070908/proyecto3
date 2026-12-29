import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const documents = [
  { path: "/legal/privacidad", heading: "Política de privacidad" },
  { path: "/legal/cookies", heading: "Política de cookies" },
  { path: "/legal/terminos", heading: "Términos y condiciones" },
  { path: "/legal/envios", heading: "Envíos y devoluciones" },
] as const;

test.describe("páginas legales", () => {
  test("publican políticas vigentes con contenido y datos de contacto", async ({
    page,
  }) => {
    for (const document of documents) {
      await page.goto(document.path);
      await expect(
        page.getByRole("heading", { level: 1, name: document.heading }),
      ).toBeVisible();
      await expect(page.getByText("Documento en preparación")).toHaveCount(0);
      await expect(page.getByText(/Última actualización:/)).toBeVisible();

      const whatsappLink = page
        .getByRole("link", { name: "Escribir por WhatsApp" })
        .filter({ visible: true })
        .first();
      await expect(whatsappLink).toHaveAttribute("href", /wa\.me\/584227804040/);
      await expect(
        page.locator("main").getByRole("link", { name: "sesgostore@gmail.com" }).first(),
      ).toHaveAttribute("href", "mailto:sesgostore@gmail.com");
    }

    await page.goto("/legal/privacidad");
    await expect(page.getByText(/carrito guarda en tu navegador/i)).toBeVisible();
    await expect(page.getByText(/intención de compra/i)).toBeVisible();

    await page.goto("/legal/cookies");
    await expect(page.getByText(/no usa cookies de publicidad/i)).toBeVisible();

    await page.goto("/legal/terminos");
    await expect(page.getByText(/Pago Móvil, Binance y Divisa/)).toBeVisible();

    await page.goto("/legal/envios");
    await expect(page.getByText(/dentro de Venezuela/i).first()).toBeVisible();
  });

  test("publica el endpoint consolidado /legal con índice, políticas y canonical", async ({
    page,
  }) => {
    await page.goto("/legal");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Términos y políticas de servicio",
      }),
    ).toBeVisible();
    for (const heading of [
      "Política de privacidad",
      "Política de cookies",
      "Términos y condiciones",
      "Envíos y devoluciones",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    }

    const index = page.getByRole("navigation", { name: "Contenido legal" });
    await expect(index.getByRole("link", { name: "Privacidad" })).toHaveAttribute(
      "href",
      "#privacidad",
    );
    await expect(index.getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "#cookies",
    );
    await expect(index.getByRole("link", { name: "Términos" })).toHaveAttribute(
      "href",
      "#terminos",
    );
    await expect(
      index.getByRole("link", { name: "Envíos y devoluciones" }),
    ).toHaveAttribute("href", "#envios");

    await expect(page.getByText(/Pago Móvil, Binance y Divisa/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "sesgostore@gmail.com" }).first(),
    ).toHaveAttribute("href", "mailto:sesgostore@gmail.com");
    await expect(page.locator("#privacidad")).toBeVisible();
    await expect(page.locator("#cookies")).toBeVisible();
    await expect(page.locator("#terminos")).toBeVisible();
    await expect(page.locator("#envios")).toBeVisible();
    await expect(page.getByText(/Última actualización:/).first()).toBeVisible();

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(/\/legal$/);
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots ?? "").not.toContain("noindex");
  });

  test("@a11y las páginas legales no tienen violaciones críticas", async ({ page }) => {
    for (const path of [...documents.map((document) => document.path), "/legal"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(blocking).toEqual([]);
    }
  });
});
