import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
  uniqueSuffix,
} from "./helpers/catalog-fixtures";

test.describe("lista de deseos", () => {
  test("agrega desde una tarjeta, persiste, abre el drawer y quita la fragancia", async ({
    page,
  }) => {
    const suffix = uniqueSuffix();
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: `Deseo E2E ${suffix}`,
    });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}`);
      const card = page
        .getByTestId("product-card")
        .filter({ visible: true })
        .filter({ hasText: product.name });
      await expect(card).toHaveCount(1);

      const toggle = card.getByTestId("wishlist-toggle");
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.getByTestId("wishlist-count").filter({ visible: true }),
      ).toHaveText("1");

      const stored = await page.evaluate(() => {
        const raw = window.localStorage.getItem("sesgo-perfum:wishlist:v1");
        return raw ? (JSON.parse(raw) as Record<string, unknown>[]) : [];
      });
      expect(stored).toHaveLength(1);
      expect(Object.keys(stored[0] ?? {}).sort()).toEqual([
        "brandName",
        "imageAlt",
        "imageUrl",
        "name",
        "slug",
      ]);
      expect(stored[0]?.slug).toBe(product.slug);

      await page.reload();
      await expect(
        page.getByTestId("wishlist-count").filter({ visible: true }),
      ).toHaveText("1");

      await page
        .getByRole("button", { name: /Abrir lista de deseos/i })
        .filter({ visible: true })
        .click();
      const drawer = page.getByRole("dialog", { name: "Lista de deseos" });
      await expect(drawer).toBeVisible();
      await expect(drawer.getByTestId("wishlist-item")).toHaveCount(1);
      await expect(drawer.getByTestId("wishlist-item")).toContainText(product.name);
      await expect(drawer.getByRole("link", { name: "Ver ficha" })).toHaveAttribute(
        "href",
        `/perfumes/${product.slug}`,
      );

      await drawer
        .getByRole("button", { name: `Quitar ${product.name} de la lista de deseos` })
        .click();
      await expect(drawer.getByTestId("wishlist-item")).toHaveCount(0);
      await expect(drawer.getByText("Aún no guardas fragancias.")).toBeVisible();
      await expect(drawer.getByRole("link", { name: "Explorar catálogo" })).toBeVisible();

      await drawer.getByRole("button", { name: "Cerrar lista de deseos" }).click();
      await expect(page.getByTestId("wishlist-count")).toBeHidden();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("guarda y quita desde la ficha de producto", async ({ page }) => {
    const suffix = uniqueSuffix();
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: `Ficha deseo ${suffix}`,
      variants: [{ sizeMl: 50, priceCents: 5200, stock: 4 }],
    });

    try {
      await page.goto(`/perfumes/${product.slug}`);
      const toggle = page
        .getByTestId("wishlist-toggle")
        .filter({ visible: true })
        .first();
      await expect(toggle).toContainText("Guardar en lista de deseos");
      await expect(toggle).toHaveAttribute("aria-pressed", "false");

      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(toggle).toContainText("En tu lista de deseos");
      await expect(
        page.getByTestId("wishlist-count").filter({ visible: true }),
      ).toHaveText("1");

      await page
        .getByRole("button", { name: /Abrir lista de deseos/i })
        .filter({ visible: true })
        .click();
      const drawer = page.getByRole("dialog", { name: "Lista de deseos" });
      await expect(drawer.getByTestId("wishlist-item")).toContainText(product.name);

      await drawer.getByRole("button", { name: /Vaciar lista de deseos/i }).click();
      await expect(drawer.getByText("Aún no guardas fragancias.")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("@a11y el drawer de lista de deseos no tiene violaciones críticas", async ({
    page,
  }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({ brand, family });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}`);
      await page
        .getByTestId("product-card")
        .filter({ visible: true })
        .getByTestId("wishlist-toggle")
        .click();
      await page
        .getByRole("button", { name: /Abrir lista de deseos/i })
        .filter({ visible: true })
        .click();
      await expect(page.getByRole("dialog", { name: "Lista de deseos" })).toBeVisible();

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
