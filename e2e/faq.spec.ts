import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestFaq,
  uniqueSuffix,
} from "./helpers/catalog-fixtures";

test.describe("FAQ pública y contacto", () => {
  test("muestra preguntas publicadas ordenadas, acordeón y JSON-LD", async ({ page }) => {
    const suffix = uniqueSuffix();
    const oldPosition = 50 + Math.floor(Math.random() * 1000);
    const published = await createTestFaq({
      question: `¿Pregunta pública ${suffix}?`,
      answer: `Respuesta pública ${suffix}.`,
      category: "Envíos",
      position: oldPosition,
      isPublished: true,
    });
    const hidden = await createTestFaq({
      question: `¿Pregunta oculta ${suffix}?`,
      answer: `Respuesta oculta ${suffix}.`,
      position: 0,
      isPublished: false,
    });

    try {
      await page.goto("/faq");
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "Preguntas frecuentes.",
      );
      const details = page.locator("details", { hasText: published.question });
      await expect(details).toBeVisible();
      await expect(page.getByText(hidden.question)).toHaveCount(0);

      const summary = details.locator("summary");
      await summary.click();
      await expect(details.locator("p")).toBeVisible();
      await expect(details.locator("p")).toContainText(`Respuesta pública ${suffix}.`);

      const jsonLdTexts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
      const faqJsonLd = jsonLdTexts
        .map((text) => JSON.parse(text) as Record<string, unknown>)
        .find((entry) => entry["@type"] === "FAQPage");
      expect(faqJsonLd).toBeDefined();
      expect(JSON.stringify(faqJsonLd)).toContain(published.question);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        /\/faq$/,
      );
    } finally {
      await cleanupCatalogFixtures({ faqIds: [published.id, hidden.id] });
    }
  });

  test("contacto muestra el número y correo configurados y no inventa horario", async ({
    page,
  }) => {
    await page.goto("/contacto");

    const whatsappLink = page
      .getByRole("link", { name: "Escribir por WhatsApp" })
      .filter({ visible: true })
      .first();
    await expect(whatsappLink).toHaveAttribute("href", /wa\.me\/584227804040/);
    await expect(
      page.locator("main").getByRole("link", { name: "sesgostore@gmail.com" }).first(),
    ).toHaveAttribute("href", "mailto:sesgostore@gmail.com");
    await expect(
      page.getByText(/horario de atención se confirmará próximamente/i),
    ).toBeVisible();
    await expect(page.getByText(/Lunes a sábado/i)).toHaveCount(0);
    await expect(page.getByText("Pagos", { exact: true })).toBeVisible();
    await expect(page.getByText(/Pago Móvil, Binance y Divisa/)).toBeVisible();
  });

  test("@a11y la FAQ pública no tiene violaciones críticas", async ({ page }) => {
    const faq = await createTestFaq({
      question: `¿Pregunta accesible ${uniqueSuffix()}?`,
      answer: "Respuesta accesible de prueba.",
      position: 1,
    });

    try {
      await page.goto("/faq");
      await expect(page.locator("details", { hasText: faq.question })).toBeVisible();

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(blocking).toEqual([]);
    } finally {
      await cleanupCatalogFixtures({ faqIds: [faq.id] });
    }
  });
});
