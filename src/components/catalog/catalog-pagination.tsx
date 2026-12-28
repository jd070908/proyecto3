import Link from "next/link";

import { buildCatalogHref, type CatalogFilters } from "@/lib/catalog/filters";

type CatalogPaginationProps = {
  filters: CatalogFilters;
  pageCount: number;
};

const linkClass =
  "inline-flex items-center justify-center border border-line px-5 py-3 text-[0.58rem] font-semibold tracking-[0.22em] text-ivory uppercase transition-colors hover:border-gold hover:text-gold";

export function CatalogPagination({ filters, pageCount }: CatalogPaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const previousPage = Math.max(1, filters.page - 1);
  const nextPage = Math.min(pageCount, filters.page + 1);

  return (
    <nav
      aria-label="Paginación del catálogo"
      className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6"
    >
      {filters.page > 1 ? (
        <Link
          href={buildCatalogHref({ ...filters, page: previousPage })}
          className={linkClass}
        >
          ← Anterior
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center justify-center border border-line/40 px-5 py-3 text-[0.58rem] font-semibold tracking-[0.22em] text-muted/50 uppercase"
        >
          ← Anterior
        </span>
      )}

      <p className="text-xs text-muted">
        Página {filters.page} de {pageCount}
      </p>

      {filters.page < pageCount ? (
        <Link
          href={buildCatalogHref({ ...filters, page: nextPage })}
          className={linkClass}
        >
          Siguiente →
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center justify-center border border-line/40 px-5 py-3 text-[0.58rem] font-semibold tracking-[0.22em] text-muted/50 uppercase"
        >
          Siguiente →
        </span>
      )}
    </nav>
  );
}
