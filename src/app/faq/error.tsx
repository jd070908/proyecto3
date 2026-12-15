"use client";

import { CatalogErrorState } from "@/components/catalog/catalog-error-state";

export default function FaqError({ reset }: { error: Error; reset: () => void }) {
  return (
    <CatalogErrorState
      onRetry={reset}
      title="No pudimos cargar las preguntas frecuentes."
      description="Puede ser un problema temporal de conexión. Probá de nuevo o escribinos por WhatsApp."
    />
  );
}
