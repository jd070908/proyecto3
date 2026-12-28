import type { Product, ProductImage, ProductVariant } from "@/db/schema";

import type { FieldDef } from "./form-types";
import { priceToInput } from "./schemas";

export function brandFields(brand?: {
  name: string;
  slug: string;
  logoUrl: string | null;
}): FieldDef[] {
  return [
    {
      name: "name",
      label: "Nombre",
      type: "text",
      defaultValue: brand?.name,
      required: true,
      placeholder: "Lattafa",
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      defaultValue: brand?.slug,
      required: true,
      hint: "Se usa en la URL. Si lo dejas vacío, se genera desde el nombre.",
      placeholder: "lattafa",
    },
    {
      name: "logoFile",
      label: "Subir isotipo (PNG, WebP o JPG)",
      type: "file",
      accept: "image/png,image/webp,image/jpeg,.png,.webp,.jpg,.jpeg",
      span: 2,
      hint: "Opcional. Se convierte a WebP de hasta 512×512, conserva transparencia y elimina metadatos. Máximo 2 MB. Si subes un archivo, tiene prioridad sobre la URL manual.",
    },
    {
      name: "logoUrl",
      label: "URL del logo (opcional, avanzado)",
      type: "text",
      defaultValue: brand?.logoUrl ?? "",
      span: 2,
      hint: "Ruta interna (/img/...) o URL https://. También puedes subir el archivo arriba.",
    },
  ];
}

export function familyFields(family?: {
  name: string;
  slug: string;
  description: string | null;
}): FieldDef[] {
  return [
    {
      name: "name",
      label: "Nombre",
      type: "text",
      defaultValue: family?.name,
      required: true,
      placeholder: "Oriental",
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      defaultValue: family?.slug,
      required: true,
      hint: "Si lo dejas vacío, se genera desde el nombre.",
      placeholder: "oriental",
    },
    {
      name: "description",
      label: "Descripción",
      type: "textarea",
      defaultValue: family?.description ?? "",
      span: 2,
      hint: "Ámbar, incienso, resinas y especias cálidas.",
    },
  ];
}

export function faqFields(faq?: {
  question: string;
  answer: string;
  category: string | null;
  position: number;
  isPublished: boolean;
}): FieldDef[] {
  return [
    {
      name: "question",
      label: "Pregunta",
      type: "text",
      defaultValue: faq?.question,
      required: true,
      span: 2,
    },
    {
      name: "answer",
      label: "Respuesta",
      type: "textarea",
      defaultValue: faq?.answer,
      required: true,
      span: 2,
    },
    {
      name: "category",
      label: "Categoría",
      type: "text",
      defaultValue: faq?.category ?? "",
      placeholder: "Productos, Pedidos, Pagos…",
    },
    {
      name: "position",
      label: "Orden",
      type: "number",
      min: 0,
      defaultValue: faq?.position ?? 0,
      required: true,
      hint: "Menor número aparece primero.",
    },
    {
      name: "isPublished",
      label: "Publicada en la FAQ",
      type: "checkbox",
      defaultChecked: faq?.isPublished ?? true,
      span: 2,
    },
  ];
}

type Option = { id: string; name: string };

export function productFields(options: {
  brands: Option[];
  families: Option[];
  product?: Product;
}): FieldDef[] {
  const { brands, families, product } = options;

  return [
    {
      name: "name",
      label: "Nombre",
      type: "text",
      defaultValue: product?.name,
      required: true,
      section: "Datos del producto",
      placeholder: "Oud Mood",
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      defaultValue: product?.slug,
      required: true,
      hint: "Si lo dejas vacío, se genera desde el nombre.",
      placeholder: "lattafa-oud-mood",
    },
    {
      name: "brandId",
      label: "Marca",
      type: "select",
      defaultValue: product?.brandId,
      required: true,
      options: brands.map((brand) => ({ value: brand.id, label: brand.name })),
    },
    {
      name: "familyId",
      label: "Familia olfativa",
      type: "select",
      defaultValue: product?.familyId,
      required: true,
      options: families.map((family) => ({ value: family.id, label: family.name })),
    },
    {
      name: "type",
      label: "Tipo",
      type: "select",
      defaultValue: product?.type ?? "arabe",
      required: true,
      options: [
        { value: "arabe", label: "Árabe" },
        { value: "disenador", label: "Diseñador" },
      ],
    },
    {
      name: "gender",
      label: "Género",
      type: "select",
      defaultValue: product?.gender ?? "",
      options: [
        { value: "", label: "Sin especificar" },
        { value: "femenino", label: "Femenino" },
        { value: "masculino", label: "Masculino" },
        { value: "unisex", label: "Unisex" },
      ],
    },
    {
      name: "concentration",
      label: "Concentración",
      type: "select",
      defaultValue: product?.concentration ?? "",
      options: [
        { value: "", label: "Sin especificar" },
        { value: "edc", label: "EDC" },
        { value: "edt", label: "EDT" },
        { value: "edp", label: "EDP" },
        { value: "parfum", label: "Parfum" },
        { value: "extrait", label: "Extrait" },
      ],
    },
    {
      name: "featured",
      label: "Destacado en la home",
      type: "checkbox",
      defaultChecked: product?.featured ?? false,
    },
    {
      name: "notesTop",
      label: "Notas de salida",
      type: "text",
      defaultValue: product?.notesTop.join(", "),
      hint: "Separadas por coma.",
      span: 2,
      placeholder: "Oud, Azafrán",
    },
    {
      name: "notesHeart",
      label: "Notas de corazón",
      type: "text",
      defaultValue: product?.notesHeart.join(", "),
      hint: "Separadas por coma.",
      span: 2,
      placeholder: "Rosa, Pachulí",
    },
    {
      name: "notesBase",
      label: "Notas de fondo",
      type: "text",
      defaultValue: product?.notesBase.join(", "),
      hint: "Separadas por coma.",
      span: 2,
      placeholder: "Ámbar, Madera de oud",
    },
    {
      name: "description",
      label: "Descripción",
      type: "textarea",
      defaultValue: product?.description ?? "",
      span: 2,
    },
    ...(product
      ? [
          {
            name: "version",
            label: "Versión",
            type: "hidden" as const,
            defaultValue: product.version,
          },
        ]
      : []),
  ];
}

export function variantFields(variant?: ProductVariant): FieldDef[] {
  return [
    {
      name: "sizeMl",
      label: "Tamaño (ml)",
      type: "number",
      min: 1,
      defaultValue: variant?.sizeMl,
      required: true,
      section: variant ? undefined : "Nueva variante",
    },
    {
      name: "priceCents",
      label: "Precio (USD)",
      type: "text",
      defaultValue: variant ? priceToInput(variant.priceCents) : "",
      required: true,
      inputMode: "decimal",
      placeholder: "45.00",
    },
    {
      name: "stock",
      label: "Stock",
      type: "number",
      min: 0,
      defaultValue: variant?.stock,
      required: true,
    },
    {
      name: "sku",
      label: "SKU",
      type: "text",
      defaultValue: variant?.sku,
      required: true,
      placeholder: "LAT-OUD-50",
    },
    {
      name: "isActive",
      label: "Variante activa",
      type: "checkbox",
      defaultChecked: variant?.isActive ?? true,
      span: 2,
    },
    ...(variant
      ? [
          {
            name: "id",
            label: "ID",
            type: "hidden" as const,
            defaultValue: variant.id,
          },
          {
            name: "version",
            label: "Versión",
            type: "hidden" as const,
            defaultValue: variant.version,
          },
        ]
      : []),
  ];
}

export function imageFields(
  image?: Pick<ProductImage, "id" | "url" | "alt" | "isPrimary">,
): FieldDef[] {
  return [
    {
      name: "url",
      label: "URL de la imagen",
      type: "text",
      defaultValue: image?.url ?? "/img/products/placeholder.jpg",
      required: true,
      span: 2,
      hint: "Ruta interna o URL https:// (opción avanzada).",
    },
    {
      name: "alt",
      label: "Texto alternativo",
      type: "text",
      defaultValue: image?.alt,
      required: true,
      span: 2,
      hint: "Describe la imagen para SEO y lectores de pantalla.",
    },
    {
      name: "isPrimary",
      label: "Imagen principal",
      type: "checkbox",
      defaultChecked: image?.isPrimary ?? false,
      span: 2,
    },
    ...(image
      ? [
          {
            name: "id",
            label: "ID",
            type: "hidden" as const,
            defaultValue: image.id,
          },
        ]
      : []),
  ];
}
