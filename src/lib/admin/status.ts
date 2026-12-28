import type { ProductStatus } from "@/db/schema/enums";

export const productStatusLabels: Record<ProductStatus, string> = {
  draft: "Borrador",
  published: "Publicado",
  archived: "Archivado",
};
