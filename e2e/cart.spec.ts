import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
} from "./helpers/catalog-fixtures";

async function addVariantToCart(page: Page, slug: string, sizeLabel: string) {
  await page.goto(`/perfumes/${slug}`);
  await page
    .getByRole("radio", { name: new RegExp(sizeLabel) })
    .filter({ visible: true })
    .check();
  await page.getByTestId("product-cta").filter({ visible: true }).click();
  await expect(page.getByRole("dialog", { name: "Tu carrito" })).toBeVisible();
}

test.describe("carrito", () => {
  test("agrega, persiste al recargar, edita cantidad, quita y arma checkout", async ({
    page,
  }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: "Oud Carrito E2E",
      variants: [
        { sizeMl: 50, priceCents: 4500, stock: 5 },
        { sizeMl: 100, priceCents: 7500, stock: 1 },
      ],
    });

    try {
      // Carrito vacío: checkout deshabilitado y acción para explorar
      await page.goto("/");
      await page.getByRole("button", { name: /Abrir carrito/ }).click();
      const dialog = page.getByRole("dialog", { name: "Tu carrito" });
      await expect(dialog.getByText("Tu carrito está vacío.")).toBeVisible();
      await expect(
        dialog.getByRole("button", { name: "Comprar por WhatsApp" }),
      ).toBeDisabled();
      await expect(dialog.getByRole("link", { name: "Explorar catálogo" })).toBeVisible();
      await dialog.getByRole("button", { name: "Cerrar carrito" }).click();
      await expect(dialog).toHaveCount(0);

      // Agrega la variante de 50 ml (RF-38)
      await addVariantToCart(page, product.slug, "50 ml");
      await expect(page.getByTestId("cart-count")).toHaveText("1");
      await expect(page.getByTestId("cart-item")).toHaveCount(1);
      await expect(page.getByTestId("cart-item")).toContainText(product.name);
      await expect(page.getByTestId("cart-item")).toContainText("50 ml");
      await expect(page.getByTestId("cart-item")).toContainText("US$ 45.00");
      await expect(page.getByTestId("cart-total")).toHaveText("US$ 45.00");

      const checkout = page.getByRole("link", { name: "Comprar por WhatsApp" });
      const href = await checkout.getAttribute("href");
      expect(href).toMatch(/^https:\/\/wa\.me\/\d+/);
      await expect(
        page
          .getByRole("dialog", { name: "Tu carrito" })
          .getByText(/Pago Móvil, Binance y Divisa/),
      ).toBeVisible();
      const message = new URL(href ?? "").searchParams.get("text") ?? "";
      expect(message).toContain(product.name);
      expect(message).toContain("50 ml");
      expect(message).toContain("Total: US$ 45.00");
      expect(message).toMatch(/https?:\/\//);

      // Persistencia tras recargar
      await page.reload();
      await expect(page.getByTestId("cart-count")).toHaveText("1");
      await page.getByRole("button", { name: /Abrir carrito/ }).click();
      const reloadedDialog = page.getByRole("dialog", { name: "Tu carrito" });
      await expect(reloadedDialog.getByTestId("cart-item")).toHaveCount(1);
      await expect(reloadedDialog.getByTestId("cart-item")).toContainText(product.name);

      // Cambiar cantidad recalcula subtotal y total
      await reloadedDialog
        .getByRole("button", { name: `Agregar una unidad de ${product.name}` })
        .click();
      await expect(reloadedDialog.getByTestId("cart-item-quantity")).toHaveText("2");
      await expect(reloadedDialog.getByTestId("cart-item-subtotal")).toHaveText(
        "US$ 90.00",
      );
      await expect(reloadedDialog.getByTestId("cart-total")).toHaveText("US$ 90.00");
      await expect(page.getByTestId("cart-count")).toHaveText("2");

      await reloadedDialog
        .getByRole("button", { name: `Quitar una unidad de ${product.name}` })
        .click();
      await expect(reloadedDialog.getByTestId("cart-item-quantity")).toHaveText("1");
      await expect(reloadedDialog.getByTestId("cart-total")).toHaveText("US$ 45.00");

      // Quitar ítem deja carrito vacío
      await reloadedDialog
        .getByRole("button", { name: `Quitar ${product.name} del carrito` })
        .click();
      await expect(reloadedDialog.getByText("Tu carrito está vacío.")).toBeVisible();
      await expect(page.getByTestId("cart-count")).toBeHidden();
      await expect(page.getByRole("button", { name: "Abrir carrito" })).toBeVisible();

      // Vaciar carrito desde el drawer con ítems
      await page.goto(`/perfumes/${product.slug}`);
      await page.getByTestId("product-cta").filter({ visible: true }).click();
      const secondDialog = page.getByRole("dialog", { name: "Tu carrito" });
      await expect(secondDialog.getByTestId("cart-item")).toHaveCount(1);
      await secondDialog.getByRole("button", { name: "Vaciar carrito" }).click();
      await expect(secondDialog.getByText("Tu carrito está vacío.")).toBeVisible();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("rechaza cantidad mayor al stock y bloquea el checkout", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: "Stock limitado E2E",
      variants: [{ sizeMl: 100, priceCents: 7500, stock: 1 }],
    });

    try {
      await addVariantToCart(page, product.slug, "100 ml");

      const dialog = page.getByRole("dialog", { name: "Tu carrito" });
      await expect(
        dialog.getByRole("link", { name: "Comprar por WhatsApp" }),
      ).toBeVisible();

      await dialog
        .getByRole("button", { name: `Agregar una unidad de ${product.name}` })
        .click();

      await expect(dialog.getByTestId("cart-rejected")).toContainText(
        "No hay stock suficiente para la cantidad solicitada.",
      );
      await expect(
        dialog.getByRole("link", { name: "Comprar por WhatsApp" }),
      ).toHaveCount(0);
      await expect(
        dialog.getByRole("button", { name: "Comprar por WhatsApp" }),
      ).toBeDisabled();

      await dialog
        .getByTestId("cart-rejected")
        .getByRole("button", { name: "Quitar" })
        .click();
      await expect(dialog.getByText("Tu carrito está vacío.")).toBeVisible();
    } finally {
      await cleanupCatalogFixtures({
        productIds: [product.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });

  test("@a11y el drawer del carrito no tiene violaciones críticas", async ({ page }) => {
    const brand = await createTestBrand();
    const family = await createTestFamily();
    const product = await createTestProduct({
      brand,
      family,
      name: "Accesible Carrito E2E",
    });

    try {
      await addVariantToCart(page, product.slug, "50 ml");
      await expect(page.getByTestId("cart-item")).toHaveCount(1);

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
