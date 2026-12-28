import { describe, expect, it } from "vitest";

import {
  brandSchema,
  faqSchema,
  getPublishReadinessError,
  getVariantPublishError,
  imageSchema,
  priceUsdSchema,
  productSchema,
  slugify,
  slugSchema,
  variantSchema,
} from "./schemas";

const validProduct = {
  name: "Oud Mood",
  slug: "lattafa-oud-mood",
  brandId: "11111111-1111-4111-8111-111111111111",
  familyId: "22222222-2222-4222-8222-222222222222",
  type: "arabe",
  gender: "unisex",
  concentration: "edp",
  notesTop: "Oud, Azafrán",
  notesHeart: "Rosa,  Pachulí ,",
  notesBase: "Ámbar, Madera de oud",
  description: "Un oud envolvente.",
  featured: true,
};

const validVariant = {
  sizeMl: "50",
  priceCents: "45.50",
  stock: "6",
  sku: "LAT-OUD-50",
  isActive: true,
};

describe("slugify", () => {
  it("normaliza mayúsculas, acentos y espacios", () => {
    expect(slugify("Lattafa Oud Mood")).toBe("lattafa-oud-mood");
    expect(slugify("Ámbar & Rosa")).toBe("ambar-rosa");
  });

  it("colapsa guiones repetidos y recorta extremos", () => {
    expect(slugify("  Club de Nuit — Intense  ")).toBe("club-de-nuit-intense");
    expect(slugify("--Yara--")).toBe("yara");
  });

  it("valida el formato del slug", () => {
    expect(slugSchema.safeParse("lattafa-oud-mood").success).toBe(true);
    expect(slugSchema.safeParse("Lattafa Oud").success).toBe(false);
    expect(slugSchema.safeParse("a").success).toBe(false);
  });
});

describe("precio", () => {
  it("convierte USD a centavos enteros", () => {
    expect(priceUsdSchema.parse("45")).toBe(4500);
    expect(priceUsdSchema.parse("45.5")).toBe(4550);
    expect(priceUsdSchema.parse("45.55")).toBe(4555);
    expect(priceUsdSchema.parse("0")).toBe(0);
  });

  it("rechaza precios negativos, con más de dos decimales o vacíos", () => {
    expect(priceUsdSchema.safeParse("-5").success).toBe(false);
    expect(priceUsdSchema.safeParse("45.555").success).toBe(false);
    expect(priceUsdSchema.safeParse("abc").success).toBe(false);
    expect(priceUsdSchema.safeParse("").success).toBe(false);
  });
});

describe("validación de variantes", () => {
  it("acepta una variante válida", () => {
    const parsed = variantSchema.parse(validVariant);
    expect(parsed).toEqual({
      sizeMl: 50,
      priceCents: 4550,
      stock: 6,
      sku: "LAT-OUD-50",
      isActive: true,
    });
  });

  it("rechaza stock negativo, precio negativo, tamaño 0 y SKU inválido", () => {
    expect(variantSchema.safeParse({ ...validVariant, stock: "-1" }).success).toBe(false);
    expect(variantSchema.safeParse({ ...validVariant, priceCents: "-1" }).success).toBe(
      false,
    );
    expect(variantSchema.safeParse({ ...validVariant, sizeMl: "0" }).success).toBe(false);
    expect(
      variantSchema.safeParse({ ...validVariant, sku: "SKU con espacio" }).success,
    ).toBe(false);
  });
});

describe("validación de producto", () => {
  it("parsea notas separadas por coma y normaliza opcionales", () => {
    const parsed = productSchema.parse(validProduct);
    expect(parsed.notesTop).toEqual(["Oud", "Azafrán"]);
    expect(parsed.notesHeart).toEqual(["Rosa", "Pachulí"]);
    expect(parsed.notesBase).toEqual(["Ámbar", "Madera de oud"]);
  });

  it("convierte género y concentración vacíos en null", () => {
    const parsed = productSchema.parse({
      ...validProduct,
      gender: "",
      concentration: "",
    });
    expect(parsed.gender).toBeNull();
    expect(parsed.concentration).toBeNull();
  });

  it("rechaza marca o familia con UUID inválido y tipo desconocido", () => {
    expect(productSchema.safeParse({ ...validProduct, brandId: "x" }).success).toBe(
      false,
    );
    expect(productSchema.safeParse({ ...validProduct, familyId: "" }).success).toBe(
      false,
    );
    expect(productSchema.safeParse({ ...validProduct, type: "nicho" }).success).toBe(
      false,
    );
  });
});

describe("marcas, familias, FAQ e imágenes", () => {
  it("valida marca con slug único y logo opcional", () => {
    expect(
      brandSchema.safeParse({ name: "Lattafa", slug: "lattafa", logoUrl: "" }).success,
    ).toBe(true);
    expect(
      brandSchema.safeParse({
        name: "Lattafa",
        slug: "lattafa",
        logoUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });

  it("valida FAQ con posición no negativa", () => {
    const faq = {
      question: "¿Los perfumes son originales?",
      answer: "Trabajamos con fragancias seleccionadas y verificadas.",
      category: "Productos",
      position: "0",
      isPublished: true,
    };
    expect(faqSchema.safeParse(faq).success).toBe(true);
    expect(faqSchema.safeParse({ ...faq, position: "-1" }).success).toBe(false);
    expect(faqSchema.safeParse({ ...faq, answer: "corta" }).success).toBe(false);
  });

  it("valida imagen con URL permitida y alt obligatorio", () => {
    expect(
      imageSchema.safeParse({
        url: "/img/products/placeholder.jpg",
        alt: "Oud Mood de referencia",
        isPrimary: true,
      }).success,
    ).toBe(true);
    expect(
      imageSchema.safeParse({
        url: "https://cdn.example.com/oud.jpg",
        alt: "Oud Mood",
        isPrimary: true,
      }).success,
    ).toBe(true);
    expect(
      imageSchema.safeParse({
        url: "javascript:alert(1)",
        alt: "Oud Mood",
        isPrimary: true,
      }).success,
    ).toBe(false);
    expect(
      imageSchema.safeParse({
        url: "//evil.example/oud.jpg",
        alt: "Oud Mood",
        isPrimary: true,
      }).success,
    ).toBe(false);
    expect(
      imageSchema.safeParse({
        url: "http://cdn.example.com/oud.jpg",
        alt: "Oud Mood",
        isPrimary: true,
      }).success,
    ).toBe(false);
    expect(
      imageSchema.safeParse({
        url: "https://user:pass@cdn.example.com/oud.jpg",
        alt: "Oud Mood",
        isPrimary: true,
      }).success,
    ).toBe(false);
    expect(
      imageSchema.safeParse({
        url: "/img/products/placeholder.jpg",
        alt: "",
        isPrimary: true,
      }).success,
    ).toBe(false);
  });
});

describe("reglas de publicación", () => {
  it("exige imagen y variante activa con precio", () => {
    expect(
      getPublishReadinessError({ imageCount: 1, activePricedVariantCount: 1 }),
    ).toBeNull();
    expect(
      getPublishReadinessError({ imageCount: 0, activePricedVariantCount: 1 }),
    ).toMatch(/imagen/);
    expect(
      getPublishReadinessError({ imageCount: 1, activePricedVariantCount: 0 }),
    ).toMatch(/variante/);
    expect(
      getPublishReadinessError({ imageCount: 0, activePricedVariantCount: 0 }),
    ).toMatch(/imagen y una variante/);
  });

  it("protege la última variante publicable de un producto publicado", () => {
    expect(getVariantPublishError(1)).toBeNull();
    expect(getVariantPublishError(0)).toMatch(/variante activa/);
  });
});
