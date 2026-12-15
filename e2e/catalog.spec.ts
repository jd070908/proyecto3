import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
} from "./helpers/catalog-fixtures";

const cards = (page: import("@playwright/test").Page) =>
  page.locator('[data-testid="product-card"]:visible');

test.describe("catálogo público", () => {
  test("lista publicados, pagina de 12 en 12 y omite borradores", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const productIds: string[] = [];

    try {
      for (let index = 0; index < 13; index += 1) {
        const product = await createTestProduct({
          brand,
          family,
          name: `Perfume paginado ${String(index).padStart(2, "0")}`,
          publishedAt: new Date(Date.UTC(2026, 11, 1, 12, index)),
          variants: [{ sizeMl: 50, priceCents: 4500 + index * 100, stock: 5 }],
        });
        productIds.push(product.id);
      }

      const draft = await createTestProduct({
        brand,
        family,
        name: "Borrador oculto E2E",
        status: "draft",
      });
      productIds.push(draft.id);

      await page.goto(`/catalogo?marca=${brand.slug}`);

      await expect(
        page.getByTestId("catalog-count").filter({ visible: true }),
      ).toContainText("13 perfumes");
      await expect(cards(page)).toHaveCount(12);
      await expect(page.getByText("Borrador oculto E2E")).toHaveCount(0);

      const firstPageHrefs = await cards(page)
        .locator("a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

      await page.getByRole("link", { name: "Siguiente →" }).click();
      await expect(page).toHaveURL(new RegExp(`marca=${brand.slug}`));
      await expect(page).toHaveURL(/pagina=2/);
      await expect(cards(page)).toHaveCount(1);
      await expect(
        page.getByTestId("catalog-count").filter({ visible: true }),
      ).toContainText("13 perfumes · página 2 de 2");

      const secondPageHrefs = await cards(page)
        .locator("a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      expect(new Set([...firstPageHrefs, ...secondPageHrefs]).size).toBe(13);
      expect(page.url()).not.toContain(draft.slug);

      await page.getByRole("link", { name: "← Anterior" }).click();
      await expect(page).toHaveURL(new RegExp(`marca=${brand.slug}`));
      await expect(page).not.toHaveURL(/pagina=2/);
      await expect(cards(page)).toHaveCount(12);
    } finally {
      await cleanupCatalogFixtures({
        productIds,
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("muestra el estado vacío con acción para limpiar filtros", async ({ page }) => {
    const missingBrand = `marca-sin-productos-${Date.now().toString(36)}`;

    await page.goto(`/catalogo?marca=${missingBrand}`);

    await expect(
      page.getByRole("heading", { name: /No encontramos perfumes con esos filtros/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Limpiar filtros" })).toBeVisible();

    await page.getByRole("link", { name: "Limpiar filtros" }).click();
    await expect(page).toHaveURL(/\/catalogo$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("La selección.");
  });

  test("@a11y el catálogo no tiene violaciones críticas", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({ brand, family });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}`);
      await expect(cards(page)).toHaveCount(1);

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(blocking).toEqual([]);
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });
});
