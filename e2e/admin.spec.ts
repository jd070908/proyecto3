import { expect, test } from "@playwright/test";

const email = "e2e-owner@sesgo.test";
const password = "e2e-password-12345";

test.describe("admin auth", () => {
  test("sin sesión redirige al login", async ({ page }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { name: /Acceso reservado/i })).toBeVisible();
  });

  test("login inválido muestra un error", async ({ page }) => {
    await page.goto("/admin/login");

    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Contraseña").fill("contraseña-incorrecta");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page.getByText("Email o contraseña incorrectos")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("login válido entra al panel y logout vuelve al login", async ({ page }) => {
    await page.goto("/admin/login");

    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: /Hola,/i })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();

    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { name: /Iniciar sesión/i })).toBeVisible();
  });

  test("@a11y el login no tiene violaciones críticas", async ({ page }) => {
    await page.goto("/admin/login");

    const AxeBuilder = (await import("@axe-core/playwright")).default;
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    expect(blocking).toEqual([]);
  });
});
