"use client";

import { CatalogErrorState } from "@/components/catalog/catalog-error-state";

export default function ProductError({ reset }: { error: Error; reset: () => void }) {
  return (
    <CatalogErrorState
      onRetry={reset}
      title="No pudimos cargar este perfume."
      description="Puede ser un problema temporal de conexión. Probá de nuevo o volvé al catálogo para seguir explorando."
    />
  );
}
