import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
} from "./helpers/catalog-fixtures";

/**
 * En producción con PPR, React puede dejar temporalmente una copia oculta del
 * contenido streameado mientras hidrata. Los tests interactúan con la copia
 * visible para no chocar con el DOM oculto.
 */
const visibleTestId = (page: Page, testId: string) =>
  page.getByTestId(testId).filter({ visible: true });

test.describe("ficha de producto", () => {
  test("muestra datos, variantes, precio y stock sin exponer cantidad", async ({
    page,
  }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: "Oud Mood E2E",
      description: "Un oud cálido ideal para la noche.",
      notesTop: ["Oud", "Azafrán"],
      notesHeart: ["Rosa"],
      notesBase: ["Ámbar"],
      gender: "unisex",
      concentration: "edp",
      variants: [
        { sizeMl: 50, priceCents: 4500, stock: 5 },
        { sizeMl: 100, priceCents: 7500, stock: 0 },
      ],
      images: [
        { alt: "Imagen principal de Oud Mood E2E", isPrimary: true },
        { alt: "Imagen secundaria de Oud Mood E2E", isPrimary: false },
      ],
    });

    try {
      await page.goto(`/perfumes/${product.slug}`);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);
      const summary = page.locator("main section").first();
      await expect(
        summary.getByRole("link", { name: brand.name }).filter({ visible: true }),
      ).toBeVisible();
      await expect(
        summary.getByRole("link", { name: family.name }).filter({ visible: true }),
      ).toBeVisible();
      await expect(
        summary.getByText("Un oud cálido ideal para la noche.").filter({ visible: true }),
      ).toBeVisible();
      for (const note of ["Oud", "Rosa", "Ámbar"]) {
        await expect(
          summary.getByText(note, { exact: true }).filter({ visible: true }),
        ).toBeVisible();
      }
      await expect(visibleTestId(page, "product-gallery").locator("img")).toHaveCount(2);

      const firstVariant = page
        .getByRole("radio", { name: /50 ml/ })
        .filter({ visible: true });
      const secondVariant = page
        .getByRole("radio", { name: /100 ml/ })
        .filter({ visible: true });
      await expect(firstVariant).toBeChecked();
      await expect(visibleTestId(page, "selected-price")).toHaveText("US$ 45.00");
      await expect(visibleTestId(page, "selected-availability")).toHaveText("Disponible");
      await expect(visibleTestId(page, "product-cta")).toBeEnabled();

      await secondVariant.check();
      await expect(visibleTestId(page, "selected-price")).toHaveText("US$ 75.00");
      await expect(visibleTestId(page, "selected-availability")).toHaveText("Sin stock");
      await expect(visibleTestId(page, "product-cta")).toBeDisabled();
      await expect(visibleTestId(page, "product-cta")).toHaveText("Sin stock");

      await expect(page.getByText(/Stock\s+\d+/i)).toHaveCount(0);
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("deshabilita el CTA cuando todas las variantes están sin stock", async ({
    page,
  }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: "Sin stock E2E",
      variants: [{ sizeMl: 50, priceCents: 4000, stock: 0 }],
    });

    try {
      await page.goto(`/perfumes/${product.slug}`);

      await expect(visibleTestId(page, "selected-availability")).toHaveText("Sin stock");
      await expect(visibleTestId(page, "product-cta")).toBeDisabled();
      await expect(visibleTestId(page, "product-cta")).toHaveText("Sin stock");
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("responde 404 para borradores, archivados e inexistentes", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const draft = await createTestProduct({
      brand,
      family,
      name: "Borrador 404 E2E",
      status: "draft",
    });
    const archived = await createTestProduct({
      brand,
      family,
      name: "Archivado 404 E2E",
      status: "archived",
    });

    try {
      const draftResponse = await page.goto(`/perfumes/${draft.slug}`);
      expect(draftResponse?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("no está");

      const archivedResponse = await page.goto(`/perfumes/${archived.slug}`);
      expect(archivedResponse?.status()).toBe(404);

      const missingResponse = await page.goto("/perfumes/no-existe-e2e-xyz");
      expect(missingResponse?.status()).toBe(404);
    } finally {
      await cleanupCatalogFixtures({
        productIds: [draft.id, archived.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("@a11y la ficha de producto no tiene violaciones críticas", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      variants: [
        { sizeMl: 50, priceCents: 4500, stock: 5 },
        { sizeMl: 100, priceCents: 7500, stock: 0 },
      ],
    });

    try {
      await page.goto(`/perfumes/${product.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);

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
