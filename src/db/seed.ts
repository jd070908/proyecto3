import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";

import * as schema from "./schema";
import { PAYMENT_METHODS_TEXT } from "../lib/payments";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL no está definida. Revisa .env.local.");
}

const client = postgres(connectionString, { prepare: false, max: 1 });
const db = drizzle(client, { schema });

type SeedBrand = {
  name: string;
  slug: string;
};

type SeedFamily = {
  name: string;
  slug: string;
  description: string;
};

type SeedVariant = {
  sizeMl: number;
  priceCents: number;
  stock: number;
  sku: string;
};

type SeedProduct = {
  name: string;
  slug: string;
  brandSlug: string;
  familySlug: string;
  type: "arabe" | "disenador";
  gender: "femenino" | "masculino" | "unisex";
  concentration: "edc" | "edt" | "edp" | "parfum" | "extrait";
  notesTop: string[];
  notesHeart: string[];
  notesBase: string[];
  description: string;
  featured: boolean;
  imageUrl: string;
  imageAlt: string;
  variants: SeedVariant[];
};

const brands: SeedBrand[] = [
  { name: "Afnan", slug: "afnan" },
  { name: "Armaf", slug: "armaf" },
  { name: "Lattafa", slug: "lattafa" },
];

const families: SeedFamily[] = [
  {
    name: "Amaderada",
    slug: "amaderada",
    description: "Sándalo, cedro, vetiver y maderas secas.",
  },
  {
    name: "Oriental",
    slug: "oriental",
    description: "Ámbar, incienso, resinas y especias cálidas.",
  },
  {
    name: "Floral",
    slug: "floral",
    description: "Rosa, jazmín, azahar y flores blancas.",
  },
  {
    name: "Fresca",
    slug: "fresca",
    description: "Cítricos, aromáticas y acordes acuáticos.",
  },
  {
    name: "Chipre",
    slug: "chipre",
    description: "Bergamota, musgo de roble y pachulí.",
  },
  {
    name: "Gourmand",
    slug: "gourmand",
    description: "Vainilla, caramelo, café, frutas dulces y notas golosas.",
  },
];

/**
 * Catálogo de demostración con las fragancias aportadas en `IMG/`.
 * Las notas y familias se investigaron en fuentes públicas de cada casa
 * (ver docs/00-discovery/catalogo-demo.md). Precios y stock son de demo:
 * no representan la lista final del negocio.
 */
const products: SeedProduct[] = [
  {
    name: "9PM Night Out",
    slug: "afnan-9pm-night-out",
    brandSlug: "afnan",
    familySlug: "gourmand",
    type: "arabe",
    gender: "unisex",
    concentration: "extrait",
    notesTop: ["Fruta del dragón", "Bergamota", "Cognac", "Lavanda", "Manzana"],
    notesHeart: ["Cardamomo", "Mahonial", "Gamuza", "Toffee", "Cedro"],
    notesBase: ["Haba tonka", "Akigalawood", "Ambrofix", "Pachulí"],
    description:
      "Un extrait de parfum nocturno y envolvente: fruta del dragón y cognac en la salida, un corazón cremoso de toffee y gamuza, y un fondo de tonka, maderas y pachulí. Para salidas largas y noches frescas.",
    featured: true,
    imageUrl: "/img/products/afnan/afnan-9pm-night-out/01.jpg",
    imageAlt: "Frasco y caja de 9PM Night Out de Afnan",
    variants: [{ sizeMl: 100, priceCents: 6500, stock: 6, sku: "AFN-9PMNO-100" }],
  },
  {
    name: "Club de Nuit Intense Man",
    slug: "armaf-club-de-nuit-intense-man",
    brandSlug: "armaf",
    familySlug: "amaderada",
    type: "arabe",
    gender: "masculino",
    concentration: "edp",
    notesTop: ["Manzana", "Bergamota", "Grosella negra", "Piña", "Limón"],
    notesHeart: ["Rosa", "Abedul", "Jazmín"],
    notesBase: ["Almizcle", "Ámbar gris", "Pachulí", "Vainilla"],
    description:
      "Un clásico moderno, cítrico y ahumado: frutas frescas y grosella en la apertura, un corazón de rosa, jazmín y abedul, y un fondo amaderado de pachulí, almizcle y vainilla. Proyección generosa para la noche.",
    featured: true,
    imageUrl: "/img/products/armaf/armaf-club-de-nuit-intense-man/01.jpg",
    imageAlt: "Frasco y caja de Club de Nuit Intense Man de Armaf",
    variants: [{ sizeMl: 30, priceCents: 3500, stock: 8, sku: "ARM-CDNIM-30" }],
  },
  {
    name: "Khamrah",
    slug: "lattafa-khamrah",
    brandSlug: "lattafa",
    familySlug: "gourmand",
    type: "arabe",
    gender: "unisex",
    concentration: "edp",
    notesTop: ["Canela", "Nuez moscada", "Bergamota"],
    notesHeart: ["Dátiles", "Praliné", "Tuberosa", "Mahonial"],
    notesBase: ["Vainilla", "Haba tonka", "Amberwood", "Mirra", "Benjuí", "Akigalawood"],
    description:
      "Oriental goloso y especiado: canela y nuez moscada abren paso a dátiles, praliné y tuberosa, sobre una base cálida de vainilla, tonka, mirra y maderas ambaradas. Una fragancia envolvente para climas frescos y ocasiones especiales.",
    featured: true,
    imageUrl: "/img/products/lattafa/lattafa-khamrah/01.jpg",
    imageAlt: "Frasco y caja de Khamrah de Lattafa",
    variants: [{ sizeMl: 100, priceCents: 5500, stock: 10, sku: "LAT-KHAM-100" }],
  },
  {
    name: "Odyssey Artisto The Red Edition",
    slug: "armaf-odyssey-artisto-red-edition",
    brandSlug: "armaf",
    familySlug: "oriental",
    type: "arabe",
    gender: "unisex",
    concentration: "edp",
    notesTop: ["Bergamota", "Notas de frutos secos", "Salvia"],
    notesHeart: ["Coco", "Canela", "Notas tropicales"],
    notesBase: ["Haba tonka", "Vainilla", "Ámbar"],
    description:
      "Tropical, cremoso y especiado: bergamota, frutos secos y salvia en la salida; coco, canela y frutas tropicales en el corazón; y un fondo goloso de vainilla, tonka y ámbar. Versátil para días cálidos y tardes relajadas.",
    featured: false,
    imageUrl: "/img/products/armaf/armaf-odyssey-artisto-red-edition/01.jpg",
    imageAlt: "Frasco y caja de Odyssey Artisto The Red Edition de Armaf",
    variants: [{ sizeMl: 100, priceCents: 4500, stock: 7, sku: "ARM-ART-RED-100" }],
  },
  {
    name: "Odyssey Mandarin Sky Elixir",
    slug: "armaf-odyssey-mandarin-sky-elixir",
    brandSlug: "armaf",
    familySlug: "fresca",
    type: "arabe",
    gender: "masculino",
    concentration: "edp",
    notesTop: ["Salvia", "Mandarina", "Naranja", "Azafrán"],
    notesHeart: ["Caramelo", "Haba tonka", "Tagetes"],
    notesBase: ["Vetiver", "Cedro", "Ambroxan"],
    description:
      "Un cítrico-gourmand con carácter: salvia, mandarina, naranja y azafrán en la apertura; un corazón de caramelo, tonka y tagetes; y un fondo amaderado de vetiver, cedro y ambroxan. Dulce, cálido y con un toque aromático.",
    featured: false,
    imageUrl: "/img/products/armaf/armaf-odyssey-mandarin-sky-elixir/01.webp",
    imageAlt: "Frasco y caja de Odyssey Mandarin Sky Elixir de Armaf",
    variants: [{ sizeMl: 100, priceCents: 4800, stock: 5, sku: "ARM-MSE-100" }],
  },
];

const faqs = [
  {
    question: "¿Los perfumes son originales?",
    answer:
      "Trabajamos con fragancias árabes y de diseñador seleccionadas. Cada producto indica su marca y origen; si tienes dudas sobre una referencia, consúltanos por WhatsApp antes de comprar.",
    category: "Productos",
  },
  {
    question: "¿Cuál es la diferencia entre un perfume árabe y uno de diseñador?",
    answer:
      "Los árabes suelen usar oud, ámbar y especias con mayor concentración y permanencia. Los de diseñador responden a casas internacionales y perfiles más conocidos. No hay uno mejor que otro: depende de lo que buscas.",
    category: "Productos",
  },
  {
    question: "¿Cómo elijo una familia olfativa?",
    answer:
      "Empieza por lo que te gusta oler: cítrico y fresco, floral, amaderado, oriental o dulce. Si no estás seguro, cuéntanos qué perfumes usas y para qué ocasión los buscas.",
    category: "Productos",
  },
  {
    question: "¿Cuánto dura un perfume?",
    answer:
      "Depende de la concentración, tu piel y el clima. Un EDP o un extrait suele durar más que un EDT. En la ficha indicamos la concentración de cada producto.",
    category: "Productos",
  },
  {
    question: "¿Cómo hago un pedido?",
    answer:
      "Elige el producto y el tamaño, agrégalo al carrito y envía el pedido por WhatsApp. Te confirmamos disponibilidad, forma de pago y envío antes de cerrar la compra.",
    category: "Pedidos",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer: `Aceptamos ${PAYMENT_METHODS_TEXT}. Los datos para pagar y la tasa aplicable, si corresponde, se confirman por WhatsApp antes de cerrar el pedido. Los precios se muestran en USD.`,
    category: "Pagos",
  },
  {
    question: "¿Hacen envíos nacionales?",
    answer:
      "Sí, coordinamos envíos dentro de Venezuela. El costo y el plazo dependen del destino y del courier disponible; se confirman antes de despachar.",
    category: "Envíos",
  },
  {
    question: "¿Puedo cambiar o devolver un producto?",
    answer:
      "Los cambios y devoluciones se evalúan caso por caso. Escríbenos por WhatsApp con tu número de pedido y te indicamos el procedimiento.",
    category: "Devoluciones",
  },
  {
    question: "¿Los precios incluyen impuestos?",
    answer:
      "Los precios publicados son finales en USD. Cualquier impuesto o cargo adicional se informa antes de confirmar el pedido.",
    category: "Pagos",
  },
  {
    question: "¿Puedo retirar en tienda?",
    answer:
      "Por ahora coordinamos entregas y envíos. Si el retiro es una opción para tu zona, te lo confirmamos por WhatsApp.",
    category: "Envíos",
  },
];

async function upsertBrand(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  brand: SeedBrand,
) {
  await tx
    .insert(schema.brands)
    .values(brand)
    .onConflictDoNothing({ target: schema.brands.slug });

  const [row] = await tx
    .select({ id: schema.brands.id })
    .from(schema.brands)
    .where(eq(schema.brands.slug, brand.slug));

  if (!row) {
    throw new Error(`No se pudo crear la marca ${brand.name}`);
  }

  return row.id;
}

async function upsertFamily(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  family: SeedFamily,
) {
  await tx
    .insert(schema.olfactoryFamilies)
    .values(family)
    .onConflictDoNothing({ target: schema.olfactoryFamilies.slug });

  const [row] = await tx
    .select({ id: schema.olfactoryFamilies.id })
    .from(schema.olfactoryFamilies)
    .where(eq(schema.olfactoryFamilies.slug, family.slug));

  if (!row) {
    throw new Error(`No se pudo crear la familia ${family.name}`);
  }

  return row.id;
}

async function upsertProduct(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  product: SeedProduct,
  brandId: string,
  familyId: string,
) {
  await tx
    .insert(schema.products)
    .values({
      name: product.name,
      slug: product.slug,
      brandId,
      familyId,
      type: product.type,
      gender: product.gender,
      concentration: product.concentration,
      notesTop: product.notesTop,
      notesHeart: product.notesHeart,
      notesBase: product.notesBase,
      description: product.description,
      status: "published",
      featured: product.featured,
      publishedAt: new Date("2026-12-14T12:00:00Z"),
    })
    .onConflictDoNothing({ target: schema.products.slug });

  const [row] = await tx
    .select({ id: schema.products.id })
    .from(schema.products)
    .where(eq(schema.products.slug, product.slug));

  if (!row) {
    throw new Error(`No se pudo crear el producto ${product.name}`);
  }

  return row.id;
}

async function seedCatalog() {
  await db.transaction(async (tx) => {
    const brandIds = new Map<string, string>();
    const familyIds = new Map<string, string>();

    for (const brand of brands) {
      brandIds.set(brand.slug, await upsertBrand(tx, brand));
    }

    for (const family of families) {
      familyIds.set(family.slug, await upsertFamily(tx, family));
    }

    for (const product of products) {
      const brandId = brandIds.get(product.brandSlug);
      const familyId = familyIds.get(product.familySlug);

      if (!brandId || !familyId) {
        throw new Error(`Marca o familia faltante para ${product.name}`);
      }

      const productId = await upsertProduct(tx, product, brandId, familyId);

      for (const variant of product.variants) {
        await tx
          .insert(schema.productVariants)
          .values({
            productId,
            sizeMl: variant.sizeMl,
            priceCents: variant.priceCents,
            stock: variant.stock,
            sku: variant.sku,
          })
          .onConflictDoNothing({ target: schema.productVariants.sku });
      }

      await tx
        .insert(schema.productImages)
        .values({
          productId,
          storageKey: `products/${product.slug}/demo`,
          url: product.imageUrl,
          alt: product.imageAlt,
          position: 0,
          isPrimary: true,
        })
        .onConflictDoNothing({
          target: schema.productImages.storageKey,
        });
    }

    const [faqCount] = await tx
      .select({ total: sql<number>`count(*)::int` })
      .from(schema.faqs);

    if ((faqCount?.total ?? 0) === 0) {
      await tx.insert(schema.faqs).values(
        faqs.map((faq, index) => ({
          question: faq.question,
          answer: faq.answer,
          category: faq.category,
          position: index,
        })),
      );
    }
  });
}

async function seedOwner() {
  // Las variables del seed son exclusivas de este script: no deben tumbar el
  // arranque de la app si están incompletas o tienen una contraseña corta.
  const emptyToUndefined = (value: unknown) =>
    typeof value === "string" && value.trim() === "" ? undefined : value;
  const seedEnv = z
    .object({
      SEED_ADMIN_EMAIL: z.preprocess(emptyToUndefined, z.email().optional()),
      SEED_ADMIN_PASSWORD: z.preprocess(
        emptyToUndefined,
        z
          .string()
          .min(10, "SEED_ADMIN_PASSWORD debe tener al menos 10 caracteres")
          .optional(),
      ),
    })
    .safeParse(process.env);

  if (!seedEnv.success) {
    throw new Error(`Variables del owner inválidas:\n${z.prettifyError(seedEnv.error)}`);
  }

  const email = seedEnv.data.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = seedEnv.data.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn(
      "Seed: SEED_ADMIN_EMAIL o SEED_ADMIN_PASSWORD vacíos; no se creó el owner.",
    );
    return;
  }

  const [existing] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(sql`lower(${schema.user.email}) = ${email}`);

  if (existing) {
    console.info(`Seed: el owner ${email} ya existe.`);
    return;
  }

  const userId = randomUUID();
  const passwordHash = await hashPassword(password);

  await db.transaction(async (tx) => {
    await tx.insert(schema.user).values({
      id: userId,
      name: "SESGO Owner",
      email,
      emailVerified: true,
      role: "owner",
      isActive: true,
    });

    await tx.insert(schema.account).values({
      id: randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: passwordHash,
    });
  });

  console.info(`Seed: owner ${email} creado.`);
}

async function main() {
  const ownerOnly = process.argv.includes("--owner-only");

  if (!ownerOnly) {
    await seedCatalog();
  }
  await seedOwner();
  console.info(ownerOnly ? "Owner asegurado." : "Seed completado.");
}

main()
  .catch((error) => {
    console.error("Seed falló:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
