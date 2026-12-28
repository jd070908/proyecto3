import { expect, test, type Page } from "@playwright/test";

import {
  cleanupCatalogFixtures,
  createTestBrand,
  createTestFamily,
  createTestProduct,
} from "./helpers/catalog-fixtures";

const adminEmail = "e2e-owner@sesgo.test";
const adminPassword = "e2e-password-12345";

async function loginAdmin(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(adminEmail);
  await page.getByLabel("Contraseña").fill(adminPassword);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe("SEO del catálogo", () => {
  test("publica desde admin, actualiza metadata, JSON-LD, sitemap y robots", async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000);

    const brand = await createTestBrand();
    const family = await createTestFamily();
    const draft = await createTestProduct({
      brand,
      family,
      name: "Perfume SEO E2E",
      slug: `perfume-seo-${Date.now().toString(36)}`,
      status: "draft",
      variants: [{ sizeMl: 50, priceCents: 4500, stock: 5 }],
    });
    const otherDraft = await createTestProduct({
      brand,
      family,
      name: "Borrador SEO oculto E2E",
      status: "draft",
    });

    try {
      await loginAdmin(page);
      await page.goto(`/admin/productos/${draft.id}`);
      await page.getByRole("button", { name: "Publicar" }).click();
      await expect(page.getByTestId("product-status")).toHaveText("Publicado");

      // Ficha pública: canonical, metadata y JSON-LD
      await page.goto(`/perfumes/${draft.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(draft.name);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toMatch(new RegExp(`/perfumes/${draft.slug}$`));
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description).toBeTruthy();

      const jsonLdTexts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
      const jsonLd = jsonLdTexts.map(
        (text) => JSON.parse(text) as Record<string, unknown>,
      );
      const productJsonLd = jsonLd.find((entry) => entry["@type"] === "Product");
      const breadcrumbJsonLd = jsonLd.find(
        (entry) => entry["@type"] === "BreadcrumbList",
      );

      expect(productJsonLd).toBeDefined();
      expect(productJsonLd?.name).toBe(draft.name);
      expect(productJsonLd?.offers).toEqual([
        expect.objectContaining({
          "@type": "Offer",
          priceCurrency: "USD",
          price: "45.00",
          availability: "https://schema.org/InStock",
        }),
      ]);
      expect(breadcrumbJsonLd?.itemListElement).toHaveLength(3);

      // Home: Organization
      await page.goto("/");
      const homeJsonLdTexts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
      expect(
        homeJsonLdTexts.some((text) => {
          const data = JSON.parse(text) as Record<string, unknown>;
          return data["@type"] === "Organization";
        }),
      ).toBe(true);

      // Catálogo: canonical, index sin filtros y noindex con filtros
      await page.goto("/catalogo");
      const catalogCanonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(catalogCanonical).toMatch(/\/catalogo$/);
      const unfilteredRobots = await page
        .locator('meta[name="robots"]')
        .getAttribute("content");
      expect(unfilteredRobots ?? "").not.toContain("noindex");

      await page.goto(`/catalogo?marca=${brand.slug}`);
      await expect(page.getByTestId("product-card")).toHaveCount(1);
      const filteredRobots = await page
        .locator('meta[name="robots"]')
        .getAttribute("content");
      expect(filteredRobots).toContain("noindex");

      // Directorio de marcas: canonical e indexación
      await page.goto("/marcas");
      const brandsCanonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(brandsCanonical).toMatch(/\/marcas$/);
      const brandsRobots = await page
        .locator('meta[name="robots"]')
        .getAttribute("content");
      expect(brandsRobots ?? "").not.toContain("noindex");

      // Sitemap: solo publicados; robots bloquea admin y api
      const sitemapResponse = await request.get("/sitemap.xml");
      expect(sitemapResponse.ok()).toBe(true);
      const sitemap = await sitemapResponse.text();
      expect(sitemap).toContain(`/perfumes/${draft.slug}`);
      expect(sitemap).toContain("/catalogo");
      expect(sitemap).toContain("/marcas");
      expect(sitemap).toContain("/legal");
      expect(sitemap).not.toContain(`/perfumes/${otherDraft.slug}`);

      const robotsResponse = await request.get("/robots.txt");
      expect(robotsResponse.ok()).toBe(true);
      const robots = await robotsResponse.text();
      expect(robots).toContain("Disallow: /admin");
      expect(robots).toContain("Disallow: /api");

      // Archivar desde admin retira la ficha, el catálogo y el sitemap
      await page.goto(`/admin/productos/${draft.id}`);
      await page.getByRole("button", { name: "Archivar" }).click();
      await expect(page.getByTestId("product-status")).toHaveText("Archivado");

      const archivedResponse = await page.goto(`/perfumes/${draft.slug}`);
      expect(archivedResponse?.status()).toBe(404);

      await page.goto(`/catalogo?marca=${brand.slug}`);
      await expect(
        page.getByRole("heading", { name: /No encontramos perfumes/i }),
      ).toBeVisible();

      const sitemapAfterArchive = await (await request.get("/sitemap.xml")).text();
      expect(sitemapAfterArchive).not.toContain(`/perfumes/${draft.slug}`);
    } finally {
      await cleanupCatalogFixtures({
        productIds: [draft.id, otherDraft.id],
        brandIds: [brand.id],
        familyIds: [family.id],
      });
    }
  });
});
