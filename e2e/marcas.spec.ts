import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("directorio de marcas", () => {
  test("la home enlaza a /marcas con isotipos, conteo discreto y enlaces al catálogo", async ({
    page,
  }) => {
    await page.goto("/");

    const exploreLink = page.getByRole("link", { name: "Explorar todas las marcas" });
    await expect(exploreLink).toHaveAttribute("href", "/marcas");
    await exploreLink.click();

    await expect(page).toHaveURL(/\/marcas$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Marcas/i);
    await expect(page.getByTestId("brands-page-summary")).toContainText(
      /\d+ marcas? · \d+ perfumes?/i,
    );

    const cards = page.getByTestId("brand-directory-card").filter({ visible: true });
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);

    for (let index = 0; index < cardCount; index += 1) {
      const card = cards.nth(index);
      await expect(card).toHaveAttribute("href", /\/catalogo\?marca=/);
      await expect(card.getByTestId("brand-directory-count")).toHaveText(
        /^\d+ perfumes?$/i,
      );
    }

    const firstCard = cards.first();
    const isotipo = firstCard.getByTestId("brand-isotipo").locator("img");
    await expect(isotipo).toBeVisible();
    await expect
      .poll(() =>
        isotipo.evaluate((image) => {
          const img = image as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);

    const firstHref = await firstCard.getAttribute("href");
    expect(firstHref).toMatch(/^\/catalogo\?marca=/);
    const escapedHref = (firstHref ?? "/catalogo?marca=").replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );
    await firstCard.click();
    await expect(page).toHaveURL(new RegExp(`${escapedHref}$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("La selección.");
  });

  test("@a11y la página de marcas no tiene violaciones críticas", async ({ page }) => {
    await page.goto("/marcas");

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    expect(blocking).toEqual([]);
  });
});
