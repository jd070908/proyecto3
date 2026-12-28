import { describe, expect, it } from "vitest";

import {
  buildCatalogHref,
  getCatalogPageCount,
  hasActiveFilters,
  normalizeCatalogFilters,
  parseCatalogFilters,
} from "./filters";

describe("filtros del catálogo", () => {
  it("parsea filtros válidos y normaliza espacios y mayúsculas", () => {
    const filters = parseCatalogFilters({
      marca: " Lattafa ",
      tipo: "ARABE",
      familia: "Oriental",
      genero: "FEMENINO",
      disponible: "1",
      precioMin: "40",
      precioMax: "70",
      q: "  Oud   Mood  ",
      pagina: "2",
    });

    expect(filters).toEqual({
      brand: "lattafa",
      type: "arabe",
      family: "oriental",
      gender: "femenino",
      available: true,
      minPriceCents: 4000,
      maxPriceCents: 7000,
      q: "Oud Mood",
      page: 2,
    });
  });

  it("ignora parámetros repetidos usando el primero", () => {
    const filters = parseCatalogFilters({
      tipo: ["arabe", "disenador"],
      marca: ["lattafa", "armaf"],
    });

    expect(filters.brand).toBe("lattafa");
    expect(filters.type).toBe("arabe");
  });

  it("descarta valores inválidos sin romper la página", () => {
    const filters = parseCatalogFilters({
      marca: "Marca con espacios",
      tipo: "nicho",
      familia: "x",
      genero: "otro",
      disponible: "quizas",
      precioMin: "-10",
      precioMax: "abc",
      pagina: "-3",
    });

    expect(filters).toEqual({ page: 1 });
  });

  it("normaliza decimales, ceros, extremos y rangos invertidos de precio", () => {
    expect(parseCatalogFilters({ precioMin: "40,50", precioMax: "70.25" })).toEqual({
      minPriceCents: 4050,
      maxPriceCents: 7025,
      page: 1,
    });
    expect(parseCatalogFilters({ precioMin: "0", precioMax: "0" })).toEqual({ page: 1 });
    expect(parseCatalogFilters({ precioMin: "999999", precioMax: "70" })).toEqual({
      maxPriceCents: 7000,
      page: 1,
    });
    expect(parseCatalogFilters({ precioMin: "90", precioMax: "40" })).toEqual({
      minPriceCents: 4000,
      maxPriceCents: 9000,
      page: 1,
    });
  });

  it("limita la página máxima y trunca búsquedas largas", () => {
    const filters = normalizeCatalogFilters({
      page: "999999",
      q: "a".repeat(200),
    });

    expect(filters.page).toBe(9999);
    expect(filters.q).toHaveLength(80);
  });

  it("detecta filtros activos", () => {
    expect(hasActiveFilters({ page: 1 })).toBe(false);
    expect(hasActiveFilters({ brand: "lattafa", page: 1 })).toBe(true);
    expect(hasActiveFilters({ gender: "unisex", page: 1 })).toBe(true);
    expect(hasActiveFilters({ available: true, page: 1 })).toBe(true);
    expect(hasActiveFilters({ minPriceCents: 4000, page: 1 })).toBe(true);
    expect(hasActiveFilters({ maxPriceCents: 7000, page: 1 })).toBe(true);
    expect(hasActiveFilters({ q: "oud", page: 1 })).toBe(true);
  });

  it("construye URLs limpias y conserva los filtros", () => {
    expect(buildCatalogHref()).toBe("/catalogo");
    expect(
      buildCatalogHref({
        brand: "lattafa",
        type: "arabe",
        family: "oriental",
        q: "Oud Mood",
        page: 2,
      }),
    ).toBe("/catalogo?marca=lattafa&tipo=arabe&familia=oriental&q=Oud+Mood&pagina=2");
    expect(
      buildCatalogHref({
        gender: "femenino",
        available: "1",
        minPrice: "40.50",
        maxPrice: "70",
      }),
    ).toBe("/catalogo?genero=femenino&disponible=1&precioMin=40.5&precioMax=70");
    expect(
      buildCatalogHref({
        minPriceCents: 4000,
        maxPriceCents: 7000,
      }),
    ).toBe("/catalogo?precioMin=40&precioMax=70");
    expect(buildCatalogHref({ brand: "", q: "   ", page: 1 })).toBe("/catalogo");
  });

  it("calcula la cantidad de páginas", () => {
    expect(getCatalogPageCount(0)).toBe(0);
    expect(getCatalogPageCount(1)).toBe(1);
    expect(getCatalogPageCount(12)).toBe(1);
    expect(getCatalogPageCount(13)).toBe(2);
    expect(getCatalogPageCount(24)).toBe(2);
  });
});
