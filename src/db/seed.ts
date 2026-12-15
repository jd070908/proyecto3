import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";

import * as schema from "./schema";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL no está definida. Revisá .env.local.");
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
  variants: SeedVariant[];
};

const brands: SeedBrand[] = [
  { name: "Lattafa", slug: "lattafa" },
  { name: "Armaf", slug: "armaf" },
  { name: "Dior", slug: "dior" },
  { name: "Chanel", slug: "chanel" },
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
    description: "Vainilla, caramelo, café y notas dulces.",
  },
];

const products: SeedProduct[] = [
  {
    name: "Oud Mood",
    slug: "lattafa-oud-mood",
    brandSlug: "lattafa",
    familySlug: "oriental",
    type: "arabe",
    gender: "unisex",
    concentration: "edp",
    notesTop: ["Oud", "Azafrán"],
    notesHeart: ["Rosa", "Pachulí"],
    notesBase: ["Ámbar", "Madera de oud"],
    description:
      "Un oud envolvente con azafrán y rosa. Intenso, cálido y de larga permanencia.",
    featured: true,
    variants: [
      { sizeMl: 50, priceCents: 4500, stock: 6, sku: "LAT-OUD-50" },
      { sizeMl: 100, priceCents: 7500, stock: 4, sku: "LAT-OUD-100" },
    ],
  },
  {
    name: "Asad",
    slug: "lattafa-asad",
    brandSlug: "lattafa",
    familySlug: "amaderada",
    type: "arabe",
    gender: "masculino",
    concentration: "edp",
    notesTop: ["Piña", "Tabaco"],
    notesHeart: ["Canela", "Cuero"],
    notesBase: ["Vainilla", "Madera"],
    description: "Dulce, especiado y amaderado. Una firma con presencia para la noche.",
    featured: false,
    variants: [{ sizeMl: 100, priceCents: 5500, stock: 8, sku: "LAT-ASAD-100" }],
  },
  {
    name: "Yara",
    slug: "lattafa-yara",
    brandSlug: "lattafa",
    familySlug: "gourmand",
    type: "arabe",
    gender: "femenino",
    concentration: "edp",
    notesTop: ["Mandarina", "Orquídea"],
    notesHeart: ["Jazmín", "Heliotropo"],
    notesBase: ["Vainilla", "Leche", "Madera"],
    description:
      "Gourmand cremoso y femenino. Vainilla, flores blancas y un fondo suave.",
    featured: true,
    variants: [{ sizeMl: 100, priceCents: 5200, stock: 10, sku: "LAT-YARA-100" }],
  },
  {
    name: "Club de Nuit Intense",
    slug: "armaf-club-de-nuit-intense",
    brandSlug: "armaf",
    familySlug: "fresca",
    type: "arabe",
    gender: "masculino",
    concentration: "edt",
    notesTop: ["Limón", "Piña", "Bergamota"],
    notesHeart: ["Abedul", "Jazmín"],
    notesBase: ["Almizcle", "Ámbar", "Pachulí"],
    description: "Fresco y ahumado a la vez. Un clásico moderno con proyección generosa.",
    featured: false,
    variants: [{ sizeMl: 105, priceCents: 4800, stock: 5, sku: "ARM-CDNI-105" }],
  },
  {
    name: "Club de Nuit Untold",
    slug: "armaf-club-de-nuit-untold",
    brandSlug: "armaf",
    familySlug: "floral",
    type: "arabe",
    gender: "unisex",
    concentration: "edp",
    notesTop: ["Azafrán", "Jazmín"],
    notesHeart: ["Rosa", "Ámbar gris"],
    notesBase: ["Ámbar", "Madera", "Almizcle"],
    description: "Floral ambarado con azafrán. Elegante, cálido y versátil.",
    featured: false,
    variants: [{ sizeMl: 105, priceCents: 6500, stock: 3, sku: "ARM-CdNU-105" }],
  },
  {
    name: "Odyssey Homme",
    slug: "armaf-odyssey-homme",
    brandSlug: "armaf",
    familySlug: "oriental",
    type: "arabe",
    gender: "masculino",
    concentration: "edt",
    notesTop: ["Manzana", "Bergamota"],
    notesHeart: ["Lavanda", "Geranio"],
    notesBase: ["Vainilla", "Haba tonka", "Ámbar"],
    description:
      "Aromático y dulce, con manzana y vainilla. Fácil de llevar todos los días.",
    featured: false,
    variants: [{ sizeMl: 100, priceCents: 4200, stock: 7, sku: "ARM-ODY-100" }],
  },
  {
    name: "Sauvage",
    slug: "dior-sauvage",
    brandSlug: "dior",
    familySlug: "fresca",
    type: "disenador",
    gender: "masculino",
    concentration: "edt",
    notesTop: ["Bergamota", "Pimienta"],
    notesHeart: ["Lavanda", "Pimienta de Sichuan"],
    notesBase: ["Ambroxan", "Cedro", "Almizcle"],
    description: "El fresco amaderado contemporáneo. Limpio, luminoso y con carácter.",
    featured: true,
    variants: [
      { sizeMl: 100, priceCents: 12000, stock: 4, sku: "DIOR-SAUV-100" },
      { sizeMl: 200, priceCents: 16500, stock: 2, sku: "DIOR-SAUV-200" },
    ],
  },
  {
    name: "J'adore",
    slug: "dior-jadore",
    brandSlug: "dior",
    familySlug: "floral",
    type: "disenador",
    gender: "femenino",
    concentration: "edp",
    notesTop: ["Pera", "Melón"],
    notesHeart: ["Jazmín", "Rosa", "Tuberosa"],
    notesBase: ["Almizcle", "Vainilla", "Cedro"],
    description: "Un ramo floral luminoso y femenino. Jazmín, rosa y un fondo cálido.",
    featured: false,
    variants: [
      { sizeMl: 50, priceCents: 9500, stock: 3, sku: "DIOR-JAD-50" },
      { sizeMl: 100, priceCents: 13500, stock: 2, sku: "DIOR-JAD-100" },
    ],
  },
  {
    name: "Homme Intense",
    slug: "dior-homme-intense",
    brandSlug: "dior",
    familySlug: "amaderada",
    type: "disenador",
    gender: "masculino",
    concentration: "edp",
    notesTop: ["Lavanda", "Pera"],
    notesHeart: ["Iris", "Ambreta"],
    notesBase: ["Cedro", "Vainilla", "Virginia cedar"],
    description: "Iris, lavanda y vainilla. Elegante, sobrio y con una estela refinada.",
    featured: false,
    variants: [{ sizeMl: 100, priceCents: 12500, stock: 3, sku: "DIOR-HINT-100" }],
  },
  {
    name: "Bleu de Chanel",
    slug: "chanel-bleu-de-chanel",
    brandSlug: "chanel",
    familySlug: "amaderada",
    type: "disenador",
    gender: "masculino",
    concentration: "edp",
    notesTop: ["Limón", "Menta", "Pomelo"],
    notesHeart: ["Jengibre", "Nuez moscada", "Jazmín"],
    notesBase: ["Incienso", "Cedro", "Sándalo"],
    description: "Amaderado aromático con un fondo ahumado. Versátil, limpio y elegante.",
    featured: false,
    variants: [{ sizeMl: 100, priceCents: 13000, stock: 3, sku: "CHAN-BLEU-100" }],
  },
  {
    name: "Coco Mademoiselle",
    slug: "chanel-coco-mademoiselle",
    brandSlug: "chanel",
    familySlug: "oriental",
    type: "disenador",
    gender: "femenino",
    concentration: "edp",
    notesTop: ["Naranja", "Bergamota"],
    notesHeart: ["Rosa", "Jazmín", "Lichi"],
    notesBase: ["Pachulí", "Vainilla", "Almizcle"],
    description: "Oriental fresco con rosa y pachulí. Femenino, moderno y reconocible.",
    featured: true,
    variants: [
      { sizeMl: 50, priceCents: 11000, stock: 2, sku: "CHAN-COCO-50" },
      { sizeMl: 100, priceCents: 15000, stock: 1, sku: "CHAN-COCO-100" },
    ],
  },
  {
    name: "Chance Eau Tendre",
    slug: "chanel-chance-eau-tendre",
    brandSlug: "chanel",
    familySlug: "fresca",
    type: "disenador",
    gender: "femenino",
    concentration: "edt",
    notesTop: ["Pomelo", "Membrillo"],
    notesHeart: ["Jazmín", "Jacinto"],
    notesBase: ["Almizcle", "Cedro"],
    description: "Fresco floral, suave y luminoso. Ideal para el día a día.",
    featured: false,
    variants: [{ sizeMl: 100, priceCents: 10500, stock: 4, sku: "CHAN-CET-100" }],
  },
];

const faqs = [
  {
    question: "¿Los perfumes son originales?",
    answer:
      "Trabajamos con fragancias árabes y de diseñador seleccionadas. Cada producto indica su marca y origen; si tenés dudas sobre una referencia, consultanos por WhatsApp antes de comprar.",
    category: "Productos",
  },
  {
    question: "¿Cuál es la diferencia entre un perfume árabe y uno de diseñador?",
    answer:
      "Los árabes suelen usar oud, ámbar y especias con mayor concentración y permanencia. Los de diseñador responden a casas internacionales y perfiles más conocidos. No hay uno mejor que otro: depende de lo que buscás.",
    category: "Productos",
  },
  {
    question: "¿Cómo elijo una familia olfativa?",
    answer:
      "Empezá por lo que te gusta oler: cítrico y fresco, floral, amaderado, oriental o dulce. Si no estás seguro, contanos qué perfumes usás y para qué ocasión lo buscás.",
    category: "Productos",
  },
  {
    question: "¿Cuánto dura un perfume?",
    answer:
      "Depende de la concentración, tu piel y el clima. Un EDP suele durar más que un EDT. En la ficha indicamos la concentración de cada producto.",
    category: "Productos",
  },
  {
    question: "¿Cómo hago un pedido?",
    answer:
      "Elegí el producto y el tamaño, agregalo al carrito y enviá el pedido por WhatsApp. Te confirmamos disponibilidad, forma de pago y envío antes de cerrar la compra.",
    category: "Pedidos",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer:
      "Los métodos de pago se confirman por WhatsApp al momento del pedido. Los precios se muestran en USD y la conversión a bolívares, si aplica, se acuerda antes de pagar.",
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
      "Los cambios y devoluciones se evalúan caso por caso. Escribinos por WhatsApp con tu número de pedido y te indicamos el procedimiento.",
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
      publishedAt: new Date("2026-12-13T12:00:00Z"),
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
          storageKey: `products/${product.slug}/placeholder`,
          url: "/img/products/placeholder.jpg",
          alt: `Imagen de referencia de ${product.name}`,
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
  await seedCatalog();
  await seedOwner();
  console.info("Seed completado.");
}

main()
  .catch((error) => {
    console.error("Seed falló:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
