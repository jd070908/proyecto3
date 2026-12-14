import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("home", () => {
  test("muestra la identidad y la navegación principal", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "El aroma",
    );
    await expect(
      page.getByRole("link", { name: "Explorar el catálogo" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Navegación principal" }),
    ).toBeVisible();
  });

  test("el catálogo informa que está en preparación", async ({ page }) => {
    await page.goto("/catalogo");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "tomando forma",
    );
  });

  test("@a11y la home no tiene violaciones críticas", async ({ page }) => {
    await page.goto("/");

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "critical" || violation.impact === "serious",
    );

    expect(blocking).toEqual([]);
  });
});
