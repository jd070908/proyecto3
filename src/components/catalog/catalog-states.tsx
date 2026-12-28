import { ButtonLink } from "@/components/ui/button";

type CatalogEmptyStateProps = {
  filtered: boolean;
};

export function CatalogEmptyState({ filtered }: CatalogEmptyStateProps) {
  return (
    <div className="border border-line bg-surface px-6 py-14 text-center sm:px-10">
      <p className="eyebrow justify-center">Catálogo</p>
      <h2 className="mt-6 font-display text-3xl leading-tight font-light text-ivory">
        {filtered
          ? "No encontramos perfumes con esos filtros."
          : "Todavía no hay perfumes publicados."}
      </h2>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
        {filtered
          ? "Prueba con otra marca, familia o término de búsqueda; también puedes volver al catálogo completo."
          : "Estamos preparando la selección. Mientras tanto, puedes escribirnos para recibir asesoría personalizada."}
      </p>
      <div className="mt-8 flex justify-center">
        {filtered ? (
          <ButtonLink href="/catalogo">Limpiar filtros</ButtonLink>
        ) : (
          <ButtonLink href="/contacto" variant="outline">
            Ir a contacto
          </ButtonLink>
        )}
      </div>
    </div>
  );
}

export function CatalogLoadingState() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando catálogo…</span>
      <div aria-hidden className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="h-96 border border-line bg-surface" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="border border-line bg-surface">
              <div className="aspect-square bg-ink-soft" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 bg-line" />
                <div className="h-7 w-3/4 bg-line" />
                <div className="h-3 w-1/2 bg-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
