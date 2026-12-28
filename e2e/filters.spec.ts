import { expect, test } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
  uniqueSuffix,
} from "./helpers/catalog-fixtures";
import {
  openCategorySidebar,
  setBudgetSlider,
  visibleCatalogFilterForm,
} from "./helpers/catalog-ui";

test.describe("filtros del catálogo", () => {
  test("combina marca, tipo y familia con AND y limpia los filtros", async ({ page }) => {
    const suffix = uniqueSuffix();
    const brand = await createTestBrand();
    const oriental = await createTestFamily({ name: "Oriental Filtros E2E" });
    const fresca = await createTestFamily({ name: "Fresca Filtros E2E" });

    const arabeOriental = await createTestProduct({
      brand,
      family: oriental,
      name: `Árabe oriental filtros ${suffix}`,
      type: "arabe",
      notesTop: ["Oud"],
    });
    const arabeFresca = await createTestProduct({
      brand,
      family: fresca,
      name: `Árabe fresco filtros ${suffix}`,
      type: "arabe",
      notesTop: ["Cítricos"],
    });
    const disenadorOriental = await createTestProduct({
      brand,
      family: oriental,
      name: `Diseñador oriental filtros ${suffix}`,
      type: "disenador",
      notesTop: ["Iris"],
    });

    try {
      await page.goto("/catalogo");
      await openCategorySidebar(page);
      const form = visibleCatalogFilterForm(page);

      await form.getByLabel("Marca").selectOption({ label: brand.name });
      await form.getByLabel("Tipo").selectOption("arabe");
      await form.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(page).toHaveURL(new RegExp(`marca=${brand.slug}`));
      await expect(page).toHaveURL(/tipo=arabe/);
      const firstCount = page.getByTestId("catalog-count").filter({ visible: true });
      await expect(firstCount).toContainText("2 perfumes");
      await expect(
        page.getByText("Árabe oriental filtros").filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Árabe fresco filtros").filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Diseñador oriental filtros").filter({ visible: true }),
      ).toHaveCount(0);

      await openCategorySidebar(page);
      const secondForm = visibleCatalogFilterForm(page);
      await expect(secondForm.getByLabel("Marca")).toHaveValue(brand.slug);
      await expect(secondForm.getByLabel("Tipo")).toHaveValue("arabe");
      await secondForm
        .getByLabel("Familia olfativa")
        .selectOption({ label: oriental.name });
      await secondForm.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(page).toHaveURL(new RegExp(`familia=${oriental.slug}`));
      await expect(page).toHaveURL(/tipo=arabe/);
      await expect(firstCount).toContainText("1 perfume");
      await expect(
        page.getByText("Árabe oriental filtros").filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText("Árabe fresco filtros").filter({ visible: true }),
      ).toHaveCount(0);

      await openCategorySidebar(page);
      const thirdForm = visibleCatalogFilterForm(page);
      await thirdForm.getByRole("link", { name: "Limpiar" }).click();

      await expect(page).toHaveURL(/\/catalogo$/);
      await openCategorySidebar(page);
      await expect(visibleCatalogFilterForm(page).getByLabel("Marca")).toHaveValue("");
      await expect(visibleCatalogFilterForm(page).getByLabel("Tipo")).toHaveValue("");
      await expect(
        visibleCatalogFilterForm(page).getByLabel("Familia olfativa"),
      ).toHaveValue("");
      await expect(
        page.getByText(arabeOriental.name).filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText(arabeFresca.name).filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText(disenadorOriental.name).filter({ visible: true }),
      ).toBeVisible();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [arabeOriental.id, arabeFresca.id, disenadorOriental.id],
        brandIds: [brand.id],
        familyIds: [oriental.id, fresca.id],
      });
    }
  });

  test("filtra por género y disponibilidad desde la UI y la URL", async ({ page }) => {
    const suffix = uniqueSuffix();
    const brand = await createTestBrand();
    const family = await createTestFamily();

    const femeninoDisponible = await createTestProduct({
      brand,
      family,
      name: `Femenino disponible ${suffix}`,
      gender: "femenino",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 5 }],
    });
    const masculinoSinStock = await createTestProduct({
      brand,
      family,
      name: `Masculino sin stock ${suffix}`,
      gender: "masculino",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 0 }],
    });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}`);
      await openCategorySidebar(page);
      const form = visibleCatalogFilterForm(page);

      await form.getByLabel("Género").selectOption("femenino");
      await form.getByLabel("Disponibilidad").selectOption("1");
      await form.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(page).toHaveURL(new RegExp(`marca=${brand.slug}`));
      await expect(page).toHaveURL(/genero=femenino/);
      await expect(page).toHaveURL(/disponible=1/);
      await expect(
        page.getByTestId("catalog-count").filter({ visible: true }),
      ).toContainText("1 perfume");
      await expect(
        page.getByText(femeninoDisponible.name).filter({ visible: true }),
      ).toBeVisible();
      await expect(
        page.getByText(masculinoSinStock.name).filter({ visible: true }),
      ).toHaveCount(0);

      await page.goto(`/catalogo?marca=${brand.slug}&genero=masculino&disponible=1`);
      await expect(
        page.getByRole("heading", { name: /No encontramos perfumes con esos filtros/i }),
      ).toBeVisible();

      await page.goto(`/catalogo?marca=${brand.slug}`);
      await openCategorySidebar(page);
      const resetForm = visibleCatalogFilterForm(page);
      await expect(resetForm.getByLabel("Género")).toHaveValue("");
      await expect(resetForm.getByLabel("Disponibilidad")).toHaveValue("");
    } finally {
      await cleanupCatalogFixtures({
        productIds: [femeninoDisponible.id, masculinoSinStock.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("filtra por presupuesto con el slider desde la barra lateral oculta", async ({
    page,
  }) => {
    const suffix = uniqueSuffix();
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const barato = await createTestProduct({
      brand,
      family,
      name: `Precio bajo ${suffix}`,
      variants: [{ sizeMl: 50, priceCents: 3000, stock: 5 }],
    });
    const medio = await createTestProduct({
      brand,
      family,
      name: `Precio medio ${suffix}`,
      variants: [{ sizeMl: 50, priceCents: 5500, stock: 5 }],
    });
    const caro = await createTestProduct({
      brand,
      family,
      name: `Precio alto ${suffix}`,
      variants: [{ sizeMl: 50, priceCents: 9500, stock: 5 }],
    });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}`);
      await expect(page.getByTestId("category-sidebar")).toHaveCount(0);

      await openCategorySidebar(page);
      const form = visibleCatalogFilterForm(page);
      const slider = await setBudgetSlider(page, 70);
      await expect(slider).toHaveValue("70");
      await expect(form.locator(".budget-bubble")).toContainText("70");
      await expect(slider).toHaveAttribute("aria-valuetext", /70/);
      await form.getByRole("button", { name: "Aplicar filtros" }).click();

      await expect(page).toHaveURL(/precioMax=70/);
      await expect(page).not.toHaveURL(/precioMin=/);
      await expect(
        page.getByTestId("catalog-count").filter({ visible: true }),
      ).toContainText("2 perfumes");
      await expect(page.getByText(medio.name).filter({ visible: true })).toBeVisible();
      await expect(page.getByText(barato.name).filter({ visible: true })).toBeVisible();
      await expect(page.getByText(caro.name).filter({ visible: true })).toHaveCount(0);

      await openCategorySidebar(page);
      await expect(
        page.getByRole("slider", { name: "Presupuesto máximo (USD)" }),
      ).toHaveValue("70");
      await visibleCatalogFilterForm(page).getByRole("link", { name: "Limpiar" }).click();
      await expect(page).toHaveURL(/\/catalogo$/);
    } finally {
      await cleanupCatalogFixtures({
        productIds: [barato.id, medio.id, caro.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("aplica filtros desde la URL", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({ brand, family });

    try {
      await page.goto(`/catalogo?marca=${brand.slug}&tipo=arabe&familia=${family.slug}`);

      await expect(
        page.getByTestId("product-card").filter({ visible: true }),
      ).toHaveCount(1);
      await expect(page.getByText(product.name).filter({ visible: true })).toBeVisible();
      await expect(
        page.getByTestId("catalog-count").filter({ visible: true }),
      ).toContainText("1 perfume");
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });
});
