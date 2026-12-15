import { expect, test, type Page } from "@playwright/test";

const email = "e2e-owner@sesgo.test";
const password = "e2e-password-12345";

function unique() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Las pruebas crean sus propias marcas y familias porque el catálogo del seed
 * no está garantizado en CI. Los nombres llevan un sufijo único para no chocar
 * entre workers.
 */
function fixture(prefix: string) {
  const id = unique();
  return {
    id,
    name: `${prefix} ${id}`,
    slug: `${prefix.toLowerCase()}-${id}`,
  };
}

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/**
 * Next conserva temporalmente el DOM del segmento anterior durante una
 * transición. Para no chocar con esos formularios ocultos, cada acción se
 * busca dentro de su propio formulario.
 */
function formWithButton(page: Page, buttonName: string) {
  return page.locator("form").filter({
    has: page.getByRole("button", { name: buttonName }),
  });
}

test.describe("CRUD del catálogo", () => {
  test("alta de marca, familia y producto, publicación y eliminación", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const brand = fixture("MarcaE2E");
    const editedBrand = `${brand.name} editada`;
    const family = fixture("FamiliaE2E");
    const product = fixture("ProductoE2E");
    const skuBase = `E2E-${product.id}`.toUpperCase();

    await login(page);

    // Marca
    await page.goto("/admin/marcas");
    const createBrandForm = formWithButton(page, "Crear marca");
    await createBrandForm.getByLabel("Nombre").fill(brand.name);
    await createBrandForm.getByLabel("Slug").fill(brand.slug);
    await createBrandForm.getByRole("button", { name: "Crear marca" }).click();

    await expect(page).toHaveURL(/\/admin\/marcas\/[0-9a-f-]{36}$/);
    const brandUrl = page.url();
    await expect(page.getByRole("heading", { level: 1, name: brand.name })).toBeVisible();

    const brandForm = formWithButton(page, "Guardar cambios");
    await brandForm.getByLabel("Nombre").fill(editedBrand);
    await brandForm.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Marca actualizada.")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: editedBrand }),
    ).toBeVisible();

    // Familia olfativa
    await page.goto("/admin/familias");
    const createFamilyForm = formWithButton(page, "Crear familia");
    await createFamilyForm.getByLabel("Nombre").fill(family.name);
    await createFamilyForm.getByLabel("Slug").fill(family.slug);
    await createFamilyForm
      .getByLabel("Descripción")
      .fill("Familia creada por la prueba E2E del panel.");
    await createFamilyForm.getByRole("button", { name: "Crear familia" }).click();

    await expect(page).toHaveURL(/\/admin\/familias\/[0-9a-f-]{36}$/);
    const familyUrl = page.url();
    await expect(
      page.getByRole("heading", { level: 1, name: family.name }),
    ).toBeVisible();

    // Producto con su primera variante
    await page.goto("/admin/productos/nuevo");
    const createProductForm = formWithButton(page, "Crear producto");
    await createProductForm.getByLabel("Nombre").fill(product.name);
    await createProductForm.getByLabel("Slug").fill(product.slug);
    await createProductForm.getByLabel("Marca").selectOption({ label: editedBrand });
    await createProductForm
      .getByLabel("Familia olfativa")
      .selectOption({ label: family.name });
    await createProductForm.getByLabel("Notas de salida").fill("Oud, Azafrán");
    await createProductForm.getByLabel("Tamaño (ml)").fill("50");
    await createProductForm.getByLabel("Precio (USD)").fill("45.00");
    await createProductForm.getByLabel("Stock").fill("6");
    await createProductForm.getByLabel("SKU").fill(`${skuBase}-50`);
    await createProductForm.getByRole("button", { name: "Crear producto" }).click();

    await expect(page).toHaveURL(/\/admin\/productos\/[0-9a-f-]{36}$/);
    const productUrl = page.url();
    await expect(
      page.getByRole("heading", { level: 1, name: product.name }),
    ).toBeVisible();
    await expect(page.getByTestId("product-status")).toHaveText("Borrador");
    await expect(page.getByText("/img/products/placeholder.jpg")).toBeVisible();

    // Publicación: ya tiene imagen y una variante con precio. Las acciones de
    // estado no muestran mensaje de éxito; la señal es el estado revalidado.
    await page.getByRole("button", { name: "Publicar" }).click();
    await expect(page.getByTestId("product-status")).toHaveText("Publicado");
    await expect(page.getByRole("button", { name: "Volver a borrador" })).toBeVisible();

    // El listado público refleja el producto recién publicado
    await page.goto(`/catalogo?marca=${brand.slug}`);
    const publicCard = page.locator(`a[href="/perfumes/${product.slug}"]:visible`);
    await expect(publicCard).toHaveCount(1);
    await expect(publicCard).toContainText(product.name);

    await page.goto(productUrl);

    // Variante adicional
    const addVariant = page.locator("details", { hasText: "Agregar variante" });
    await addVariant.locator("summary").click();
    await addVariant.getByLabel("Tamaño (ml)").fill("100");
    await addVariant.getByLabel("Precio (USD)").fill("75.00");
    await addVariant.getByLabel("Stock").fill("2");
    await addVariant.getByLabel("SKU").fill(`${skuBase}-100`);
    await addVariant.getByRole("button", { name: "Agregar variante" }).click();
    await expect(page.getByText("Variante agregada.")).toBeVisible();
    await expect(page.getByText("100 ml")).toBeVisible();

    // Imagen adicional y cambio de principal
    const addImage = page.locator("details", { hasText: "Agregar imagen" });
    await addImage.locator("summary").click();
    await addImage
      .getByLabel("URL de la imagen")
      .fill("https://cdn.example.com/e2e/oud-lateral.jpg");
    await addImage
      .getByLabel("Texto alternativo")
      .fill("Vista lateral del perfume de prueba");
    await addImage.getByRole("button", { name: "Agregar imagen" }).click();
    await expect(page.getByText("Imagen agregada.")).toBeVisible();
    await expect(page.getByTestId("image-card")).toHaveCount(2);

    await page
      .getByTestId("image-card")
      .nth(1)
      .getByRole("button", {
        name: "Marcar principal",
      })
      .click();
    const imageCards = page.getByTestId("image-card");
    await expect(imageCards.nth(1).getByText("Principal", { exact: true })).toBeVisible();
    await expect(imageCards.nth(0).getByText("Principal", { exact: true })).toHaveCount(
      0,
    );

    // Reordenar: la imagen lateral sube al primer lugar
    await imageCards.nth(1).getByRole("button", { name: "Subir" }).click();
    await expect(imageCards.nth(0)).toContainText(
      "https://cdn.example.com/e2e/oud-lateral.jpg",
    );

    // Archivado y republicación
    await page.getByRole("button", { name: "Archivar" }).click();
    await expect(page.getByTestId("product-status")).toHaveText("Archivado");
    await expect(page.getByRole("button", { name: "Publicar" })).toBeVisible();

    const archivedResponse = await page.goto(`/perfumes/${product.slug}`);
    expect(archivedResponse?.status()).toBe(404);

    await page.goto(productUrl);
    await page.getByRole("button", { name: "Publicar" }).click();
    await expect(page.getByTestId("product-status")).toHaveText("Publicado");

    // La eliminación exige el slug exacto
    const deleteProductForm = formWithButton(page, "Eliminar producto");
    await deleteProductForm.getByLabel("Confirmación").fill("slug-incorrecto");
    await deleteProductForm.getByRole("button", { name: "Eliminar producto" }).click();
    await expect(deleteProductForm.getByRole("alert")).toContainText("confirmar");
    await expect(page).toHaveURL(productUrl);

    await deleteProductForm.getByLabel("Confirmación").fill(product.slug);
    await deleteProductForm.getByRole("button", { name: "Eliminar producto" }).click();
    await expect(page).toHaveURL(/\/admin\/productos$/);
    await expect(page.getByRole("link", { name: product.name })).toHaveCount(0);

    // Limpieza de la taxonomía creada por la prueba
    await page.goto(brandUrl);
    await page.getByLabel("Confirmación").fill("ELIMINAR");
    await page.getByRole("button", { name: "Eliminar definitivamente" }).click();
    await expect(page).toHaveURL(/\/admin\/marcas$/);
    await expect(page.getByRole("rowheader", { name: editedBrand })).toHaveCount(0);

    await page.goto(familyUrl);
    await page.getByLabel("Confirmación").fill("ELIMINAR");
    await page.getByRole("button", { name: "Eliminar definitivamente" }).click();
    await expect(page).toHaveURL(/\/admin\/familias$/);
    await expect(page.getByRole("rowheader", { name: family.name })).toHaveCount(0);
  });

  test("CRUD de preguntas frecuentes con orden y publicación", async ({ page }) => {
    const faq = fixture("FaqE2E");

    await login(page);

    await page.goto("/admin/faq");
    const createFaqForm = formWithButton(page, "Crear pregunta");
    await createFaqForm.getByLabel("Pregunta").fill(`¿Pregunta ${faq.id}?`);
    await createFaqForm
      .getByLabel("Respuesta")
      .fill("Respuesta creada por la prueba E2E del panel.");
    await createFaqForm.getByLabel("Categoría").fill("Pedidos");
    await createFaqForm.getByLabel("Orden").fill("4");
    await createFaqForm.getByRole("button", { name: "Crear pregunta" }).click();

    await expect(page).toHaveURL(/\/admin\/faq\/[0-9a-f-]{36}$/);
    const faqUrl = page.url();
    await expect(
      page.getByRole("heading", { level: 1, name: `¿Pregunta ${faq.id}?` }),
    ).toBeVisible();

    const faqForm = formWithButton(page, "Guardar cambios");
    await faqForm.getByLabel("Pregunta").fill(`¿Pregunta editada ${faq.id}?`);
    await faqForm.getByLabel("Orden").fill("2");
    await faqForm.getByLabel("Publicada en la FAQ").uncheck();
    await faqForm.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Pregunta frecuente actualizada.")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: `¿Pregunta editada ${faq.id}?`,
      }),
    ).toBeVisible();

    // Oculta en la FAQ pública; al publicarla vuelve a aparecer (invalida tag catalog)
    await page.goto("/faq");
    await expect(page.getByText(`¿Pregunta editada ${faq.id}?`)).toHaveCount(0);

    await page.goto(faqUrl);
    const publishForm = formWithButton(page, "Guardar cambios");
    await publishForm.getByLabel("Publicada en la FAQ").check();
    await publishForm.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Pregunta frecuente actualizada.")).toBeVisible();

    await page.goto("/faq");
    const publicFaq = page
      .locator("details", {
        hasText: `¿Pregunta editada ${faq.id}?`,
      })
      .filter({ visible: true })
      .first();
    await expect(publicFaq).toBeVisible();

    await page.goto(faqUrl);
    await page.getByLabel("Confirmación").fill("ELIMINAR");
    await page.getByRole("button", { name: "Eliminar pregunta" }).click();
    await expect(page).toHaveURL(/\/admin\/faq$/);
    await expect(
      page.getByRole("rowheader", { name: `¿Pregunta editada ${faq.id}?` }),
    ).toHaveCount(0);
  });
});

test.describe("accesibilidad del panel", () => {
  test("@a11y las páginas del panel no tienen violaciones críticas", async ({ page }) => {
    test.setTimeout(120_000);

    const AxeBuilder = (await import("@axe-core/playwright")).default;
    await login(page);

    const paths = [
      "/admin",
      "/admin/marcas",
      "/admin/familias",
      "/admin/faq",
      "/admin/productos",
      "/admin/productos/nuevo",
    ];

    for (const path of paths) {
      await page.goto(path);

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );

      expect(blocking, `Violaciones en ${path}`).toEqual([]);
    }
  });
});
