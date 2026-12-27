import { expect, test } from "@playwright/test";

test.describe("calidad de diseño y requisitos visuales", () => {
  test("logo centrado, acciones superiores y sin desbordamiento móvil", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const header = page.locator("header").first();
    const logo = page.locator('header a[href="/"]').filter({ visible: true }).first();
    await expect(logo).toBeVisible();

    const headerBox = await header.boundingBox();
    const logoBox = await logo.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(logoBox).not.toBeNull();
    if (!headerBox || !logoBox) return;

    const headerCenter = headerBox.x + headerBox.width / 2;
    const logoCenter = logoBox.x + logoBox.width / 2;
    expect(Math.abs(logoCenter - headerCenter)).toBeLessThanOrEqual(6);

    const logoFontSize = await logo.evaluate((element) =>
      Number.parseFloat(window.getComputedStyle(element).fontSize),
    );
    expect(logoFontSize).toBeGreaterThanOrEqual(26);

    const trigger = page.getByTestId("category-trigger").filter({ visible: true });
    await expect(trigger).toBeVisible();
    const menuLines = await trigger.locator("[aria-hidden] > span").count();
    expect(menuLines).toBe(3);

    const search = page.getByTestId("header-search-trigger").filter({ visible: true });
    const wishlist = page.getByTestId("wishlist-trigger").filter({ visible: true });
    const cart = page
      .getByRole("button", { name: /Abrir carrito/i })
      .filter({ visible: true });
    await expect(search).toBeVisible();
    await expect(wishlist).toBeVisible();
    await expect(cart).toBeVisible();

    const [searchBox, wishlistBox, cartBox] = await Promise.all([
      search.boundingBox(),
      wishlist.boundingBox(),
      cart.boundingBox(),
    ]);
    expect(searchBox && wishlistBox && cartBox).toBeTruthy();
    if (!searchBox || !wishlistBox || !cartBox) return;
    expect(searchBox.x).toBeGreaterThan(logoBox.x + logoBox.width);
    expect(wishlistBox.x).toBeGreaterThan(searchBox.x);
    expect(cartBox.x).toBeGreaterThan(wishlistBox.x);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(logo).toBeVisible();
    const mobileHeaderBox = await header.boundingBox();
    const mobileLogoBox = await logo.boundingBox();
    expect(mobileHeaderBox && mobileLogoBox).toBeTruthy();
    if (!mobileHeaderBox || !mobileLogoBox) return;
    expect(
      Math.abs(
        mobileLogoBox.x +
          mobileLogoBox.width / 2 -
          (mobileHeaderBox.x + mobileHeaderBox.width / 2),
      ),
    ).toBeLessThanOrEqual(6);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });

  test("hero creativo con degradado, topografía dorada, productos y sellos", async ({
    page,
  }) => {
    await page.goto("/");

    const hero = page.locator('section[aria-labelledby="hero-title"]');
    await expect(hero.getByText("100% originales", { exact: true })).toBeVisible();
    await expect(hero.getByText("Envíos a todo el país", { exact: true })).toBeVisible();

    const topography = page.getByTestId("hero-topography");
    await expect(topography).toBeVisible();
    await expect(topography).toHaveAttribute("aria-hidden", "true");
    expect(await topography.locator("path").count()).toBeGreaterThanOrEqual(20);

    const stops = await topography
      .locator("linearGradient stop")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("stop-color")),
      );
    expect(stops.join(" ").toLowerCase()).toContain("#c6a15b");

    await expect(page.getByText(/El aroma es el mensaje/i)).toHaveCount(0);
    const stage = page.getByTestId("hero-product-stage");
    await expect(stage).toBeVisible();
    expect(await stage.locator('[data-testid^="hero-slide-"]').count()).toBeGreaterThan(
      0,
    );
    await expect(page.getByRole("button", { name: "Siguiente fragancia" })).toBeVisible();
    await expect(page.getByTestId("hero-brand-watermark")).toBeVisible();

    const backdrop = page.getByTestId("hero-backdrop");
    const backgroundImage = await backdrop.evaluate(
      (element) => window.getComputedStyle(element).backgroundImage,
    );
    expect(backgroundImage).toContain("linear-gradient");
    expect(backgroundImage).toContain("rgb(8, 8, 8)");
    expect(backgroundImage).toContain("rgb(58, 51, 42)");
    expect(backgroundImage).not.toMatch(/139, 92, 246|124, 58, 237|168, 85, 247/i);

    const searchComesAfterHero = await page.evaluate(() => {
      const heroSection = document.querySelector('section[aria-labelledby="hero-title"]');
      const searchForm = document.querySelector(
        'section[aria-label="Buscar fragancias"] form[aria-label="Buscar fragancias"]',
      );
      return Boolean(
        heroSection &&
        searchForm &&
        heroSection.compareDocumentPosition(searchForm) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(searchComesAfterHero).toBe(true);
  });

  test("tokens editoriales, tipografía, sombras y anti-plantilla", async ({ page }) => {
    await page.goto("/");

    const typography = await page.evaluate(() => {
      const heading = document.querySelector("h1");
      const body = document.body;
      return {
        headingFont: heading ? window.getComputedStyle(heading).fontFamily : "",
        bodyFont: window.getComputedStyle(body).fontFamily,
        bodyBackground: window.getComputedStyle(body).backgroundColor,
      };
    });
    expect(typography.headingFont).toContain("Bodoni Moda");
    expect(typography.bodyFont).toContain("DM Sans");
    expect(typography.bodyBackground).toBe("rgb(8, 8, 8)");

    const cards = page.getByTestId("product-card").filter({ visible: true });
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);

    for (let index = 0; index < cardCount; index += 1) {
      const styles = await cards.nth(index).evaluate((element) => {
        const link = element.querySelector("a");
        if (!link) return null;
        const style = window.getComputedStyle(link);
        return {
          borderRadius: Number.parseFloat(style.borderTopLeftRadius),
          boxShadow: style.boxShadow,
        };
      });
      expect(styles).not.toBeNull();
      if (!styles) continue;
      expect(styles.borderRadius).toBeLessThanOrEqual(2);
      expect(styles.boxShadow).toBe("none");
    }

    const headerShadow = await page
      .locator("header")
      .first()
      .evaluate((element) => window.getComputedStyle(element).boxShadow);
    expect(headerShadow).toBe("none");

    const hasPurpleGradient = await page.evaluate(() => {
      const purpleTokens =
        /rgb\((139, 92, 246|124, 58, 237|168, 85, 247|147, 51, 234)\)/i;
      return Array.from(document.querySelectorAll("*")).some((element) =>
        purpleTokens.test(window.getComputedStyle(element).backgroundImage),
      );
    });
    expect(hasPurpleGradient).toBe(false);
  });

  test("barra lateral oculta por defecto, con animación natural y cierre por Escape", async ({
    page,
  }) => {
    await page.goto("/");
    const trigger = page.getByTestId("category-trigger").filter({ visible: true });
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);

    await trigger.click();
    const sidebar = page.getByRole("dialog", { name: "Categorías y filtros" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByLabel("Precio mínimo (USD)")).toBeVisible();
    await expect(sidebar.getByLabel("Precio máximo (USD)")).toBeVisible();

    const animation = await sidebar.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return { name: style.animationName, duration: style.animationDuration };
    });
    expect(animation.name).toContain("category-sidebar-in");
    expect(animation.duration).toBe("0.22s");

    await page.keyboard.press("Escape");
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("respeta prefers-reduced-motion en animaciones decorativas y drawers", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const topographyStyle = await page
      .getByTestId("hero-topography")
      .evaluate((element) => {
        const style = window.getComputedStyle(element);
        return { animationName: style.animationName, transform: style.transform };
      });
    expect(topographyStyle.animationName).toBe("none");
    expect(topographyStyle.transform).toBe("none");

    await page.getByTestId("category-trigger").filter({ visible: true }).click();
    const sidebar = page.getByRole("dialog", { name: "Categorías y filtros" });
    await expect(sidebar).toBeVisible();
    const sidebarAnimation = await sidebar.evaluate(
      (element) => window.getComputedStyle(element).animationName,
    );
    expect(sidebarAnimation).toBe("none");
  });

  test("hero rota destacados, muestra logos de marca y botones WhatsApp con icono", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const hero = page.locator('section[aria-labelledby="hero-title"]');
    const title = hero.locator("h2").first();
    const initialTitle = await title.textContent();
    const slideCount = await hero.locator('[data-testid^="hero-slide-"]').count();
    expect(slideCount).toBeGreaterThan(0);

    if (slideCount > 1) {
      await page.getByRole("button", { name: "Siguiente fragancia" }).click();
      await expect.poll(async () => await title.textContent()).not.toBe(initialTitle);
    }

    const brandCard = page.getByTestId("brand-card").filter({ visible: true }).first();
    await brandCard.scrollIntoViewIfNeeded();
    const brandLogo = brandCard.locator('img[alt^="Logo de"]');
    await expect(brandLogo).toBeVisible();
    await expect
      .poll(() =>
        brandLogo.evaluate((image) => {
          const img = image as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);

    const whatsappIconLink = page
      .getByRole("link", { name: "Escribir por WhatsApp" })
      .filter({ visible: true })
      .first();
    await expect(whatsappIconLink).toBeVisible();
    await expect(whatsappIconLink).toHaveText("");
    expect(await whatsappIconLink.locator("svg").count()).toBe(1);

    await expect(page.locator("footer")).not.toContainText(
      "Las imágenes de referencia se reemplazan",
    );
  });

  test("la navegación marca la sección activa con barra animada", async ({ page }) => {
    await page.goto("/catalogo");

    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    const catalogo = nav.getByRole("link", { name: "Catálogo" });
    await expect(catalogo).toHaveAttribute("aria-current", "page");
    const activeBar = catalogo.locator("span[aria-hidden]");
    await expect(activeBar).toHaveClass(/scale-x-100/);
    await expect(activeBar).toHaveClass(/transition-transform/);

    await page.goto("/contacto");
    const contacto = page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Contacto" });
    await expect(contacto).toHaveAttribute("aria-current", "page");
  });

  test("la ficha incluye despliegue 3D con especificaciones y giro al pasar el cursor", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/perfumes/lattafa-khamrah");

    await expect(
      page.getByRole("heading", { name: "Despliegue de la fragancia" }),
    ).toBeVisible();
    const stage = page.getByTestId("perfume-3d-stage");
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).toBeVisible();
    await expect(
      page.getByRole("term").filter({ hasText: "Presentaciones" }),
    ).toBeVisible();
    await expect(
      page.getByRole("term").filter({ hasText: "Notas de salida" }),
    ).toBeVisible();

    const bottle = page.locator(".product-3d-bottle");
    await expect(bottle).toHaveAttribute("data-layer-count", "9");
    const layers = page.getByTestId("perfume-3d-layer");
    await expect(layers).toHaveCount(9);
    const layerStyles = await layers.evaluateAll((elements) =>
      elements.map((element) => {
        const style = window.getComputedStyle(element);
        return {
          transform: style.transform,
          background: style.backgroundImage,
          borderColor: style.borderTopColor,
        };
      }),
    );
    expect(new Set(layerStyles.map((layer) => layer.transform)).size).toBe(9);
    expect(
      new Set(layerStyles.map((layer) => layer.background)).size,
    ).toBeGreaterThanOrEqual(4);
    expect(
      new Set(layerStyles.map((layer) => layer.borderColor)).size,
    ).toBeGreaterThanOrEqual(4);

    const before = await bottle.evaluate(
      (element) => window.getComputedStyle(element).transform,
    );
    await stage.hover();
    await expect
      .poll(() =>
        bottle.evaluate((element) => window.getComputedStyle(element).transform),
      )
      .not.toBe(before);
  });

  test("FAQ, contacto, legales y login mantienen identidad editorial y responsive", async ({
    page,
  }) => {
    const pages = [
      { path: "/faq", heading: /Preguntas frecuentes/i },
      { path: "/contacto", heading: /Hablemos de aroma/i },
      { path: "/legal/privacidad", heading: /Política de privacidad/i },
      { path: "/admin/login", heading: /Acceso\s*reservado/i },
    ];

    for (const item of pages) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(item.path);
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toContainText(item.heading);

      const styles = await page.evaluate(() => {
        const h1 = document.querySelector("h1");
        return {
          headingFont: h1 ? window.getComputedStyle(h1).fontFamily : "",
          bodyBackground: window.getComputedStyle(document.body).backgroundColor,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      expect(styles.headingFont).toContain("Bodoni Moda");
      expect(styles.bodyBackground).toBe("rgb(8, 8, 8)");
      expect(styles.overflow).toBe(false);

      const heavyShadow = await page.evaluate(() =>
        Array.from(document.querySelectorAll("article, aside, form, summary")).some(
          (element) => {
            const shadow = window.getComputedStyle(element).boxShadow;
            return Boolean(shadow && shadow !== "none");
          },
        ),
      );
      expect(heavyShadow).toBe(false);
    }
  });

  test("el panel admin conserva la estética editorial en login y dashboard", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await expect(page.getByRole("heading", { name: /Acceso reservado/i })).toBeVisible();
    await page.getByLabel("Email").fill("e2e-owner@sesgo.test");
    await page.getByLabel("Contraseña").fill("e2e-password-12345");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: /Hola,/i })).toBeVisible();
    await expect(page.getByText("Módulos de gestión")).toBeVisible();
    await expect(
      page.locator('a[href="/admin/productos"]').filter({ hasText: "Gestionar" }),
    ).toBeVisible();

    const panelStyles = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('a[href^="/admin/"]'));
      const moduleCards = cards.filter((card) => card.textContent?.includes("Gestionar"));
      return {
        radiusMax: Math.max(
          ...moduleCards.map((card) =>
            Number.parseFloat(window.getComputedStyle(card).borderTopLeftRadius),
          ),
        ),
        shadows: moduleCards.map((card) => window.getComputedStyle(card).boxShadow),
      };
    });
    expect(panelStyles.radiusMax).toBeLessThanOrEqual(2);
    expect(panelStyles.shadows.every((shadow) => shadow === "none")).toBe(true);
  });

  test("metadatos, canonical, JSON-LD y footer permanecen íntegros", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("SESGO PERFUM — Perfumería árabe y de diseñador");
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveAttribute("content", /100% originales/);
    await expect(description).toHaveAttribute("content", /envíos a todo el país/i);
    const canonicalHref = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(canonicalHref).toBeTruthy();
    expect(new URL(canonicalHref ?? "").pathname).toBe("/");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /SESGO PERFUM/,
    );
    const jsonLd = page.locator('script[type="application/ld+json"]');
    expect(await jsonLd.count()).toBeGreaterThan(0);
    expect((await jsonLd.allTextContents()).join(" ")).toContain("Organization");

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByRole("link", { name: "Privacidad" })).toHaveAttribute(
      "href",
      "/legal/privacidad",
    );
    await expect(footer.getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "/legal/cookies",
    );
    await expect(footer.getByRole("link", { name: "Términos" })).toHaveAttribute(
      "href",
      "/legal/terminos",
    );
    await expect(
      footer.getByRole("link", { name: "Envíos y devoluciones" }),
    ).toHaveAttribute("href", "/legal/envios");
    await expect(footer).toContainText("© 2026 SESGO PERFUM");
  });
});
