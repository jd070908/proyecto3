"use client";

import { Button } from "@/components/ui/button";

type CatalogErrorStateProps = {
  onRetry: () => void;
  title?: string;
  description?: string;
};

export function CatalogErrorState({
  onRetry,
  title = "No pudimos cargar el catálogo.",
  description = "Puede ser un problema temporal de conexión. Prueba de nuevo; si persiste, escríbenos por WhatsApp o vuelve al inicio.",
}: CatalogErrorStateProps) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto flex min-h-[50svh] max-w-3xl flex-col justify-center px-6 py-20">
        <p className="eyebrow">Error de carga</p>
        <h1
          role="alert"
          className="mt-6 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory"
        >
          {title}
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">{description}</p>
        <div className="mt-8">
          <Button type="button" onClick={onRetry}>
            Reintentar
          </Button>
        </div>
      </div>
    </section>
  );
}
