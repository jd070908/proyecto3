import { describe, expect, it } from "vitest";

import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
  toAbsoluteUrl,
} from "./jsonld";

describe("JSON-LD del catálogo", () => {
  it("construye Organization con los datos reales del sitio", () => {
    const jsonLd = buildOrganizationJsonLd({
      name: "SESGO PERFUM",
      url: "https://example.com",
      logoUrl: "https://example.com/img/brand/sesgo-logo.jpg",
      description: "Perfumería árabe y de diseñador.",
    });

    expect(jsonLd).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "SESGO PERFUM",
      url: "https://example.com",
      logo: "https://example.com/img/brand/sesgo-logo.jpg",
    });
  });

  it("construye Product con una Offer por variante y disponibilidad", () => {
    const jsonLd = buildProductJsonLd({
      name: "Oud Mood",
      description: "Un oud envolvente.",
      url: "https://example.com/perfumes/lattafa-oud-mood",
      baseUrl: "https://example.com",
      images: [
        { url: "/img/products/placeholder.jpg", alt: "Referencia" },
        { url: "https://cdn.example.com/oud.jpg", alt: "Oud" },
      ],
      brandName: "Lattafa",
      category: "Oriental",
      variants: [
        { sizeMl: 50, priceCents: 4500, available: true },
        { sizeMl: 100, priceCents: 7500, available: false },
      ],
    });

    expect(jsonLd).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Oud Mood",
      description: "Un oud envolvente.",
      url: "https://example.com/perfumes/lattafa-oud-mood",
      image: [
        "https://example.com/img/products/placeholder.jpg",
        "https://cdn.example.com/oud.jpg",
      ],
      brand: { "@type": "Brand", name: "Lattafa" },
      category: "Oriental",
    });

    expect(jsonLd.offers).toEqual([
      {
        "@type": "Offer",
        name: "Oud Mood 50 ml",
        url: "https://example.com/perfumes/lattafa-oud-mood",
        priceCurrency: "USD",
        price: "45.00",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
      },
      {
        "@type": "Offer",
        name: "Oud Mood 100 ml",
        url: "https://example.com/perfumes/lattafa-oud-mood",
        priceCurrency: "USD",
        price: "75.00",
        availability: "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    ]);
  });

  it("omite description si el producto no tiene", () => {
    const jsonLd = buildProductJsonLd({
      name: "Sin descripción",
      description: null,
      url: "https://example.com/perfumes/sin-descripcion",
      baseUrl: "https://example.com",
      images: [],
      brandName: "Marca",
      category: "Fresca",
      variants: [],
    });

    expect(jsonLd).not.toHaveProperty("description");
  });

  it("construye BreadcrumbList en orden", () => {
    const jsonLd = buildBreadcrumbJsonLd([
      { name: "Inicio", item: "https://example.com/" },
      { name: "Catálogo", item: "https://example.com/catalogo" },
      {
        name: "Oud Mood",
        item: "https://example.com/perfumes/lattafa-oud-mood",
      },
    ]);

    expect(jsonLd.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: "https://example.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Catálogo",
        item: "https://example.com/catalogo",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Oud Mood",
        item: "https://example.com/perfumes/lattafa-oud-mood",
      },
    ]);
  });

  it("resuelve URLs relativas y deja intactas las absolutas", () => {
    expect(toAbsoluteUrl("/catalogo", "https://example.com/")).toBe(
      "https://example.com/catalogo",
    );
    expect(toAbsoluteUrl("img/logo.jpg", "https://example.com")).toBe(
      "https://example.com/img/logo.jpg",
    );
    expect(toAbsoluteUrl("https://cdn.example.com/a.jpg", "https://example.com")).toBe(
      "https://cdn.example.com/a.jpg",
    );
  });

  it("construye FAQPage con preguntas y respuestas", () => {
    const jsonLd = buildFaqPageJsonLd([
      { question: "¿Hacen envíos?", answer: "Sí, a todo el país." },
      { question: "¿Cómo pago?", answer: "Se confirma por WhatsApp." },
    ]);

    expect(jsonLd).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Hacen envíos?",
          acceptedAnswer: { "@type": "Answer", text: "Sí, a todo el país." },
        },
        {
          "@type": "Question",
          name: "¿Cómo pago?",
          acceptedAnswer: { "@type": "Answer", text: "Se confirma por WhatsApp." },
        },
      ],
    });
  });

  it("escapa `<` para no cerrar el script de forma prematura", () => {
    const serialized = serializeJsonLd({
      name: "</script><script>alert(1)</script>",
    });

    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(JSON.parse(serialized)).toEqual({
      name: "</script><script>alert(1)</script>",
    });
  });
});
