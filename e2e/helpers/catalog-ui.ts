import { expect, type Locator, type Page } from "@playwright/test";

export async function openCategorySidebar(page: Page): Promise<Locator> {
  const trigger = page.getByTestId("category-trigger").filter({ visible: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Categorías y filtros" });
  await expect(dialog).toBeVisible();
  return dialog;
}

export function visibleCatalogFilterForm(page: Page): Locator {
  return page.locator('form[aria-label="Filtrar catálogo"]:visible');
}
