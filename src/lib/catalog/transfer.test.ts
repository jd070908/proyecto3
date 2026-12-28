import { describe, expect, it } from "vitest";

import { CATALOG_TRANSFER_VERSION, catalogTransferSchema } from "./transfer";

const now = "2026-12-28T00:00:00.000Z";

function minimalPayload() {
  return {
    version: CATALOG_TRANSFER_VERSION,
    exportedAt: now,
    counts: { brands: 1, families: 1, products: 1, variants: 1, images: 1, faqs: 1 },
    brands: [
      {
        id: "00000000-0000-4000-8000-000000000001",
        name: "Lattafa",
        slug: "lattafa",
        logoUrl: "/api/brand-logo/brand",
        logoMimeType: "image/webp",
        logoData: Buffer.from("logo").toString("base64"),
        createdAt: now,
        updatedAt: now,
      },
    ],
    families: [
      {
        id: "00000000-0000-4000-8000-000000000002",
        name: "Oriental",
        slug: "oriental",
        description: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    products: [
      {
        id: "00000000-0000-4000-8000-000000000003",
        name: "Khamrah",
        slug: "khamrah",
        brandId: "00000000-0000-4000-8000-000000000001",
        familyId: "00000000-0000-4000-8000-000000000002",
        type: "arabe",
        gender: "unisex",
        concentration: "edp",
        notesTop: ["Canela"],
        notesHeart: ["Dátiles"],
        notesBase: ["Vainilla"],
        description: "Descripción",
        status: "published",
        featured: true,
        version: 1,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    variants: [
      {
        id: "00000000-0000-4000-8000-000000000004",
        productId: "00000000-0000-4000-8000-000000000003",
        sizeMl: 100,
        priceCents: 5500,
        stock: 10,
        sku: "LAT-KHAM-100",
        isActive: true,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
    ],
    images: [
      {
        id: "00000000-0000-4000-8000-000000000005",
        productId: "00000000-0000-4000-8000-000000000003",
        storageKey: "products/khamrah/1.jpg",
        url: "/api/media/image",
        alt: "Frasco de Khamrah",
        position: 0,
        isPrimary: true,
        mimeType: "image/jpeg",
        data: Buffer.from("image").toString("base64"),
        createdAt: now,
      },
    ],
    faqs: [
      {
        id: "00000000-0000-4000-8000-000000000006",
        question: "¿Son originales?",
        answer: "Sí, trabajamos con fragancias seleccionadas.",
        category: "Productos",
        position: 0,
        isPublished: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

describe("catalogTransferSchema", () => {
  it("acepta una exportación completa y coherente", () => {
    const parsed = catalogTransferSchema.safeParse(minimalPayload());
    expect(parsed.success).toBe(true);
  });

  it("rechaza conteos que no coinciden con las filas", () => {
    const payload = minimalPayload();
    payload.counts.products = 2;
    expect(catalogTransferSchema.safeParse(payload).success).toBe(false);
  });

  it("rechaza referencias huérfanas, base64 inválido y datos de imagen incoherentes", () => {
    const orphan = minimalPayload();
    orphan.variants[0].productId = "00000000-0000-4000-8000-000000000099";
    expect(catalogTransferSchema.safeParse(orphan).success).toBe(false);

    const badBase64 = minimalPayload();
    badBase64.images[0].data = "no-es-base64!";
    expect(catalogTransferSchema.safeParse(badBase64).success).toBe(false);

    const inconsistentImage = minimalPayload();
    (inconsistentImage.images[0] as { mimeType: string | null }).mimeType = null;
    expect(catalogTransferSchema.safeParse(inconsistentImage).success).toBe(false);

    const inconsistentLogo = minimalPayload();
    (inconsistentLogo.brands[0] as { logoMimeType: string | null }).logoMimeType = null;
    expect(catalogTransferSchema.safeParse(inconsistentLogo).success).toBe(false);
  });
});
