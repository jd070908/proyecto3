import { expect, type Locator, type Page } from "@playwright/test";

export async function openCategorySidebar(page: Page): Promise<Locator> {
  const trigger = page.getByTestId("category-trigger").filter({ visible: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Categorías y filtros" });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function setBudgetSlider(sidebar: Locator | Page, value: number | string) {
  const slider = sidebar.getByRole("slider", { name: "Presupuesto máximo (USD)" });
  await expect(slider).toBeVisible();
  await slider.evaluate((element, nextValue) => {
    const input = element as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, String(nextValue));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
  return slider;
}

export function visibleCatalogFilterForm(page: Locator | Page): Locator {
  return page.locator('form[aria-label="Filtrar catálogo"]:visible');
}
