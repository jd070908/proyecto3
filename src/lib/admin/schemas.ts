import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Convierte texto libre en slug estable: sin acentos, minúsculas y guiones.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

/**
 * Convierte centavos enteros a texto editable en el formulario (US$ 45.00 -> "45.00").
 */
export function priceToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

function intFromString(label: string, min: number, max: number) {
  return z.preprocess(
    (value) => {
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed === "" || !/^-?\d+$/.test(trimmed)) {
          return undefined;
        }
        return Number(trimmed);
      }
      return value;
    },
    z
      .number({ error: `${label} es obligatorio y debe ser un número entero` })
      .int(`${label} debe ser un número entero`)
      .min(min, `${label} debe ser mayor o igual a ${min}`)
      .max(max, `${label} no puede superar ${max}`),
  );
}

function isSafeImageLocation(value: string): boolean {
  if (value.startsWith("/")) {
    return (
      !value.startsWith("//") && !value.includes("\\") && !/[\u0000-\u001f]/.test(value)
    );
  }

  if (!value.startsWith("https://")) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

const imagePathOrUrl = z
  .string()
  .trim()
  .max(500, "La URL no puede superar 500 caracteres")
  .refine(
    (value) => value === "" || isSafeImageLocation(value),
    "Usa una ruta interna (/img/...) o una URL https:// válida",
  );

export const slugSchema = z
  .string({ error: "El slug es obligatorio" })
  .trim()
  .min(2, "El slug debe tener al menos 2 caracteres")
  .max(90, "El slug no puede superar 90 caracteres")
  .regex(SLUG_PATTERN, "Usa minúsculas, números y guiones (sin espacios ni acentos)");

export const brandSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre no puede superar 80 caracteres"),
  slug: slugSchema,
  logoUrl: imagePathOrUrl,
});

export const familySchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre no puede superar 80 caracteres"),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .max(600, "La descripción no puede superar 600 caracteres"),
});

export const faqSchema = z.object({
  question: z
    .string({ error: "La pregunta es obligatoria" })
    .trim()
    .min(5, "La pregunta debe tener al menos 5 caracteres")
    .max(300, "La pregunta no puede superar 300 caracteres"),
  answer: z
    .string({ error: "La respuesta es obligatoria" })
    .trim()
    .min(10, "La respuesta debe tener al menos 10 caracteres")
    .max(5000, "La respuesta no puede superar 5000 caracteres"),
  category: z.string().trim().max(60, "La categoría no puede superar 60 caracteres"),
  position: intFromString("El orden", 0, 9999),
  isPublished: z.boolean(),
});

const notesSchema = z
  .string()
  .trim()
  .max(400, "Las notas no pueden superar 400 caracteres")
  .transform((value) =>
    value
      .split(",")
      .map((note) => note.trim())
      .filter(Boolean),
  )
  .refine((notes) => notes.length <= 20, "Máximo 20 notas por nivel");

export const productSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(120, "El nombre no puede superar 120 caracteres"),
  slug: slugSchema,
  brandId: z.uuid({ error: "Elige una marca válida" }),
  familyId: z.uuid({ error: "Elige una familia olfativa válida" }),
  type: z.enum(["arabe", "disenador"], { error: "Elige un tipo válido" }),
  gender: z
    .enum(["", "femenino", "masculino", "unisex"], {
      error: "Elige un género válido",
    })
    .transform((value) => (value === "" ? null : value)),
  concentration: z
    .enum(["", "edc", "edt", "edp", "parfum", "extrait"], {
      error: "Elige una concentración válida",
    })
    .transform((value) => (value === "" ? null : value)),
  notesTop: notesSchema,
  notesHeart: notesSchema,
  notesBase: notesSchema,
  description: z
    .string()
    .trim()
    .max(2000, "La descripción no puede superar 2000 caracteres"),
  featured: z.boolean(),
});

export const priceUsdSchema = z
  .string({ error: "El precio es obligatorio" })
  .trim()
  .min(1, "El precio es obligatorio")
  .regex(/^\d+(?:\.\d{1,2})?$/, "Usa un precio en USD positivo con hasta dos decimales")
  .transform((value) => Math.round(Number(value) * 100))
  .refine((cents) => cents <= 100_000_000, "El precio no puede superar US$ 1.000.000");

export const variantSchema = z.object({
  sizeMl: intFromString("El tamaño", 1, 5000),
  priceCents: priceUsdSchema,
  stock: intFromString("El stock", 0, 1_000_000),
  sku: z
    .string({ error: "El SKU es obligatorio" })
    .trim()
    .min(2, "El SKU debe tener al menos 2 caracteres")
    .max(64, "El SKU no puede superar 64 caracteres")
    .regex(
      /^[A-Za-z0-9._-]+$/,
      "El SKU solo admite letras, números, punto, guion y guion bajo",
    ),
  isActive: z.boolean(),
});

export const imageSchema = z.object({
  url: z
    .string({ error: "La URL es obligatoria" })
    .trim()
    .min(1, "La URL es obligatoria")
    .max(500, "La URL no puede superar 500 caracteres")
    .refine(
      (value) => isSafeImageLocation(value),
      "Usa una ruta interna (/img/...) o una URL https:// válida",
    ),
  alt: z
    .string({ error: "El texto alternativo es obligatorio" })
    .trim()
    .min(3, "El texto alternativo debe tener al menos 3 caracteres")
    .max(200, "El texto alternativo no puede superar 200 caracteres"),
  isPrimary: z.boolean(),
});

export const imageUploadMetaSchema = imageSchema.pick({
  alt: true,
  isPrimary: true,
});

export type BrandInput = z.infer<typeof brandSchema>;
export type FamilyInput = z.infer<typeof familySchema>;
export type FaqInput = z.infer<typeof faqSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type VariantInput = z.infer<typeof variantSchema>;
export type ImageInput = z.infer<typeof imageSchema>;

export function getPublishReadinessError(input: {
  imageCount: number;
  activePricedVariantCount: number;
}): string | null {
  const missingImage = input.imageCount < 1;
  const missingVariant = input.activePricedVariantCount < 1;

  if (missingImage && missingVariant) {
    return "Para publicar necesitas al menos una imagen y una variante activa con precio mayor a 0.";
  }
  if (missingImage) {
    return "Para publicar necesitas al menos una imagen.";
  }
  if (missingVariant) {
    return "Para publicar necesitas al menos una variante activa con precio mayor a 0.";
  }
  return null;
}

export function getVariantPublishError(activePricedVariantCount: number): string | null {
  if (activePricedVariantCount < 1) {
    return "El producto está publicado: deja al menos una variante activa con precio mayor a 0.";
  }
  return null;
}
