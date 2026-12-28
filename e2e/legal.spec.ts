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
      await expect(whatsappLink).toHaveAttribute("href", /wa\.me\/584249732967/);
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

  test("@a11y las páginas legales no tienen violaciones críticas", async ({ page }) => {
    for (const document of documents) {
      await page.goto(document.path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(blocking).toEqual([]);
    }
  });
});
