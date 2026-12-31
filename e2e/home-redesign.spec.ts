import { expect, test } from "@playwright/test";

import { setBudgetSlider } from "./helpers/catalog-ui";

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
      page
        .locator('section[aria-labelledby="recent-title"]')
        .getByRole("link", { name: "Ver catálogo completo" }),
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
    ).toHaveAttribute("href", "/marcas");
  });

  test("el hero explora el catálogo y permite swipe con ratón y táctil", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const hero = page.locator('section[aria-labelledby="hero-title"]');
    await expect(hero.getByRole("link", { name: "Explorar fragancias" })).toHaveAttribute(
      "href",
      "/catalogo",
    );

    const stage = page.getByTestId("hero-product-stage");
    const title = hero.locator("h2").first();
    const slides = stage.locator('[data-testid^="hero-slide-"]');
    await expect.poll(async () => await slides.count()).toBeGreaterThan(1);
    const initialTitle = await title.textContent();

    await stage.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.5, {
        steps: 6,
      });
      await page.mouse.up();
    }

    await expect.poll(async () => await title.textContent()).not.toBe(initialTitle);
    await expect(page).toHaveURL(/\/$/);

    await stage.dispatchEvent("pointerdown", {
      pointerId: 17,
      pointerType: "touch",
      isPrimary: true,
      button: 0,
      clientX: 100,
      clientY: 100,
    });
    await stage.dispatchEvent("pointerup", {
      pointerId: 17,
      pointerType: "touch",
      isPrimary: true,
      button: 0,
      clientX: 220,
      clientY: 104,
    });
    await expect.poll(async () => await title.textContent()).toBe(initialTitle);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const mobileTitle = page
      .locator('section[aria-labelledby="hero-title"]')
      .locator("h2")
      .first();
    const mobileInitial = await mobileTitle.textContent();
    const mobileStage = page.getByTestId("hero-product-stage");
    await mobileStage.dispatchEvent("pointerdown", {
      pointerId: 19,
      pointerType: "touch",
      isPrimary: true,
      button: 0,
      clientX: 300,
      clientY: 300,
    });
    await mobileStage.dispatchEvent("pointerup", {
      pointerId: 19,
      pointerType: "touch",
      isPrimary: true,
      button: 0,
      clientX: 80,
      clientY: 302,
    });
    await expect
      .poll(async () => await mobileTitle.textContent())
      .not.toBe(mobileInitial);
  });

  test("el buscador vive solo en el tope del header y funciona", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.locator('section[aria-label="Buscar fragancias"], #home-search'),
    ).toHaveCount(0);
    await expect(page.getByTestId("header-search-trigger")).toBeVisible();

    await page.getByTestId("header-search-trigger").click();
    const dialog = page.getByRole("dialog", { name: "Buscar fragancias" });
    await expect(dialog).toBeVisible();
    await dialog.locator('input[name="q"]').fill("Afnan");
    await dialog.getByRole("button", { name: "Buscar" }).click();

    await expect(page).toHaveURL(/\/catalogo\?q=Afnan/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("La selección.");
  });

  test("la barra lateral compacta y filtra por presupuesto con slider", async ({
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
    await expect(
      sidebar.locator(
        'input[type="number"][name="precioMin"], input[type="number"][name="precioMax"]',
      ),
    ).toHaveCount(0);

    const slider = await setBudgetSlider(sidebar, 50);
    await expect(slider).toHaveValue("50");
    await expect(sidebar.locator(".budget-bubble")).toContainText("50");
    await expect(sidebar.locator(".budget-slider")).toHaveAttribute(
      "style",
      /--p:\s*\d+(\.\d+)?%/,
    );
    await sidebar.getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page).toHaveURL(/\/catalogo\?precioMax=50/);
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);

    await page.getByTestId("catalog-open-filters").click();
    const reopened = page.getByRole("dialog", { name: "Categorías y filtros" });
    await expect(reopened).toBeVisible();
    await expect(
      reopened.getByRole("slider", { name: "Presupuesto máximo (USD)" }),
    ).toHaveValue("50");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
  });

  test("agrega una fragancia al carrito desde la home con stepper y aria-live", async ({
    page,
  }) => {
    await page.goto("/");

    const card = page
      .getByTestId("recent-products")
      .getByTestId("product-card")
      .filter({ visible: true })
      .first();
    await expect(card).toBeVisible();

    const addToCart = card.getByTestId("add-to-cart");
    await expect(addToCart).toHaveAttribute("data-mode", "button");
    const addButton = addToCart.getByRole("button", { name: /al carrito$/ });
    await expect(addButton).toHaveText("Agregar");
    const initialWidth = (await addToCart.boundingBox())?.width ?? 0;

    await addButton.click();
    await expect(addToCart).toHaveAttribute("data-mode", "stepper");
    await expect(addToCart).toHaveAttribute("data-quantity", "1");
    await expect
      .poll(async () => (await addToCart.boundingBox())?.width ?? 0)
      .toBeGreaterThan(initialWidth + 10);
    await expect(page.getByTestId("cart-count").filter({ visible: true })).toHaveText(
      "1",
    );

    const announcement = card.getByTestId("add-to-cart-announcement");
    await expect(announcement).toHaveAttribute("aria-live", "polite");
    await expect(announcement).toContainText("Total en el carrito: 1 unidad");

    await addToCart.getByTestId("add-to-cart-plus").click();
    await expect(addToCart).toHaveAttribute("data-quantity", "2");
    await expect(announcement).toContainText("Total en el carrito: 2 unidades");
    await expect(page.getByTestId("cart-count").filter({ visible: true })).toHaveText(
      "2",
    );

    await addToCart.getByTestId("add-to-cart-minus").click();
    await expect(addToCart).toHaveAttribute("data-quantity", "1");
    await expect(announcement).toContainText("Total en el carrito: 1 unidad");

    await addToCart.getByTestId("add-to-cart-minus").click();
    await expect(addToCart).toHaveAttribute("data-mode", "button");
    await expect(addToCart).toHaveAttribute("data-quantity", "0");
    await expect(announcement).toContainText("se quitó del carrito");
    await expect(announcement).toContainText("Total en el carrito: 0 unidades");
    await expect(
      page.getByRole("button", { name: "Abrir carrito", exact: true }),
    ).toBeVisible();
  });
});
