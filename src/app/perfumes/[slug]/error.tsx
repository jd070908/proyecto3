"use client";

import { CatalogErrorState } from "@/components/catalog/catalog-error-state";

export default function ProductError({ reset }: { error: Error; reset: () => void }) {
  return (
    <CatalogErrorState
      onRetry={reset}
      title="No pudimos cargar este perfume."
      description="Puede ser un problema temporal de conexión. Prueba de nuevo o vuelve al catálogo para seguir explorando."
    />
  );
}
