import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { openCategorySidebar } from "./helpers/catalog-ui";

test.describe("home", () => {
  test("muestra la identidad y la navegación principal", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "SESGO PERFUM — Perfumería árabe y de diseñador",
    );
    await expect(page.getByTestId("hero-product-stage")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Explorar fragancias" }).first(),
    ).toHaveAttribute("href", "/catalogo");
    await expect(
      page.getByRole("navigation", { name: "Navegación principal" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Privacidad" })).toHaveAttribute(
      "href",
      "/legal/privacidad",
    );
    await expect(page.getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "/legal/cookies",
    );
    await expect(
      page.getByRole("link", { name: "Términos", exact: true }),
    ).toHaveAttribute("href", "/legal/terminos");
    await expect(
      page.getByRole("link", { name: "Envíos y devoluciones" }),
    ).toHaveAttribute("href", "/legal/envios");
    await expect(
      page.getByRole("link", { name: "Términos y políticas" }),
    ).toHaveAttribute("href", "/legal");
    await expect(
      page.locator("footer").getByRole("link", { name: "sesgostore@gmail.com" }),
    ).toHaveAttribute("href", "mailto:sesgostore@gmail.com");
  });

  test("el catálogo público muestra la selección y filtros ocultos por defecto", async ({
    page,
  }) => {
    await page.goto("/catalogo");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("La selección.");
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
    await openCategorySidebar(page);
    await expect(page.getByRole("search", { name: "Filtrar catálogo" })).toBeVisible();
  });

  test("@a11y la home no tiene violaciones críticas", async ({ page }) => {
    await page.goto("/");

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    expect(blocking).toEqual([]);
  });
});
