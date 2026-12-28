import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
  uniqueSuffix,
} from "./helpers/catalog-fixtures";
import { openCategorySidebar, visibleCatalogFilterForm } from "./helpers/catalog-ui";

test.describe("búsqueda del catálogo", () => {
  test("busca por nombre sin acentos y por marca", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const suffix = uniqueSuffix();
    const product = await createTestProduct({
      brand,
      family,
      name: `Ámbar J'adore ${suffix}`,
    });

    try {
      await page.goto("/catalogo?marca=" + brand.slug);
      await openCategorySidebar(page);
      const form = visibleCatalogFilterForm(page);
      await form.getByLabel("Buscar").fill(`ambar jadore ${suffix}`);
      await form.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(page).toHaveURL(/[?&]q=/);
      await expect(page).toHaveURL(new RegExp(`marca=${brand.slug}`));
      await expect(
        page.getByTestId("product-card").filter({ visible: true }),
      ).toHaveCount(1);
      await expect(page.getByText(product.name).filter({ visible: true })).toBeVisible();

      await openCategorySidebar(page);
      const formByBrand = visibleCatalogFilterForm(page);
      await formByBrand.getByLabel("Buscar").fill(brand.name.toLowerCase());
      await formByBrand.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(
        page.getByTestId("product-card").filter({ visible: true }),
      ).toHaveCount(1);
      await expect(page.getByText(product.name).filter({ visible: true })).toBeVisible();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("muestra estado vacío cuando la búsqueda no tiene resultados", async ({
    page,
  }) => {
    const query = `sincoincidencias${uniqueSuffix()}`;

    await page.goto(`/catalogo?q=${query}`);

    await expect(
      page.getByRole("heading", { name: /No encontramos perfumes con esos filtros/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Limpiar filtros" })).toBeVisible();
  });
});
