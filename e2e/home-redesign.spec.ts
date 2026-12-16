import { expect, test } from "@playwright/test";

test.describe("rediseño de home", () => {
  test("muestra Recién llegados y marcas con conteo de disponibles", async ({ page }) => {
    await page.goto("/");

    const recentHeading = page.getByRole("heading", { name: /Recién llegados/i });
    await expect(recentHeading).toBeVisible();

    const recentCards = page
      .getByTestId("recent-products")
      .getByTestId("product-card")
      .filter({ visible: true });
    const recentCount = await recentCards.count();
    expect(recentCount).toBeGreaterThan(0);
    expect(recentCount).toBeLessThanOrEqual(4);
    await expect(
      page.getByRole("link", { name: /Ver todo el catálogo/i }).first(),
    ).toHaveAttribute("href", "/catalogo");

    await expect(page.getByRole("heading", { name: /Explora por marca/i })).toBeVisible();
    const brandCards = page.getByTestId("brand-card").filter({ visible: true });
    const brandCount = await brandCards.count();
    expect(brandCount).toBeGreaterThan(0);
    for (let index = 0; index < brandCount; index += 1) {
      await expect(brandCards.nth(index)).toContainText(/\d+ disponibles?/i);
    }

    await expect(page.getByTestId("brands-summary")).toContainText(
      /\d+ marcas? · \d+ fragancias? disponibles?/i,
    );
    await expect(
      page.getByRole("link", { name: "Explorar todas las marcas" }),
    ).toHaveAttribute("href", "/catalogo");
  });

  test("buscador bajo el hero y botón de búsqueda superior funcionan", async ({
    page,
  }) => {
    await page.goto("/");

    const inlineSearch = page.getByRole("search", { name: "Buscar fragancias" });
    await expect(inlineSearch).toBeVisible();
    await inlineSearch.getByRole("searchbox").fill("Khamrah");
    await inlineSearch.getByRole("button", { name: "Buscar" }).click();

    await expect(page).toHaveURL(/\/catalogo\?q=Khamrah/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("La selección.");

    await page.goto("/");
    await page.getByTestId("header-search-trigger").click();
    const dialog = page.getByRole("dialog", { name: "Buscar fragancias" });
    await expect(dialog).toBeVisible();
    await dialog.locator('input[name="q"]').fill("Afnan");
    await dialog.getByRole("button", { name: "Buscar" }).click();

    await expect(page).toHaveURL(/\/catalogo\?q=Afnan/);
  });

  test("la barra lateral de categorías está oculta por defecto y filtra por precio", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);

    await page.getByTestId("category-trigger").filter({ visible: true }).click();
    const sidebar = page.getByRole("dialog", { name: "Categorías y filtros" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByLabel("Buscar")).toBeVisible();
    await expect(sidebar.getByLabel("Marca")).toBeVisible();
    await expect(sidebar.getByLabel("Tipo")).toBeVisible();
    await expect(sidebar.getByLabel("Familia olfativa")).toBeVisible();
    await expect(sidebar.getByLabel("Género")).toBeVisible();
    await expect(sidebar.getByLabel("Disponibilidad")).toBeVisible();
    await expect(sidebar.getByLabel("Precio mínimo (USD)")).toHaveAttribute(
      "placeholder",
      "40",
    );
    await expect(sidebar.getByLabel("Precio máximo (USD)")).toHaveAttribute(
      "placeholder",
      "70",
    );

    await sidebar.getByLabel("Precio mínimo (USD)").fill("40");
    await sidebar.getByLabel("Precio máximo (USD)").fill("70");
    await sidebar.getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page).toHaveURL(/\/catalogo\?precioMin=40&precioMax=70/);
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);

    await page.getByTestId("catalog-open-filters").click();
    await expect(
      page.getByRole("dialog", { name: "Categorías y filtros" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
  });
});
