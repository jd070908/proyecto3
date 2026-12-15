"use client";

import { CatalogErrorState } from "@/components/catalog/catalog-error-state";

export default function CatalogError({ reset }: { error: Error; reset: () => void }) {
  return <CatalogErrorState onRetry={reset} />;
}
