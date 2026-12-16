import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import {
  CatalogEmptyState,
  CatalogLoadingState,
} from "@/components/catalog/catalog-states";
import { OpenCategoriesButton } from "@/components/catalog/open-categories-button";
import { ProductCard } from "@/components/catalog/product-card";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import {
  hasActiveFilters,
  parseCatalogFilters,
  type CatalogFilters,
  type CatalogSearchParams,
} from "@/lib/catalog/filters";
import { listCatalogProducts } from "@/lib/catalog/queries";

type CatalogPageProps = {
  searchParams: Promise<CatalogSearchParams>;
};

export async function generateMetadata({
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const filters = parseCatalogFilters(await searchParams);
  const filtered = hasActiveFilters(filters) || filters.page > 1;
  const description =
    "Explora perfumes árabes y de diseñador en SESGO PERFUM. Filtra por marca, tipo y familia olfativa o busca por nombre.";

  return {
    title: "Catálogo de perfumes",
    description,
    alternates: {
      canonical: "/catalogo",
    },
    robots: filtered
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
        },
    openGraph: {
      title: "Catálogo de perfumes — SESGO PERFUM",
      description,
      url: "/catalogo",
      type: "website",
    },
  };
}

function countActiveFilters(filters: CatalogFilters): number {
  return [
    filters.brand,
    filters.type,
    filters.family,
    filters.gender,
    filters.available,
    filters.minPriceCents,
    filters.maxPriceCents,
    filters.q,
  ].filter(Boolean).length;
}

async function CatalogContent({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const filters = parseCatalogFilters(await searchParams);
  const page = await listCatalogProducts(db, filters);
  const filtered = hasActiveFilters(filters);
  const activeFilterCount = countActiveFilters(filters);

  return (
    <div className="mt-12 border-t border-line pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <OpenCategoriesButton activeCount={activeFilterCount} />
        <div className="flex flex-wrap items-baseline justify-end gap-x-5 gap-y-2">
          {filtered ? (
            <p className="text-[0.58rem] tracking-[0.22em] text-gold uppercase">
              Resultados filtrados
            </p>
          ) : null}
          <p data-testid="catalog-count" className="text-sm text-muted">
            {page.total === 0
              ? "0 perfumes"
              : `${page.total} ${page.total === 1 ? "perfume" : "perfumes"}${
                  page.pageCount > 1 ? ` · página ${page.page} de ${page.pageCount}` : ""
                }`}
          </p>
        </div>
      </div>

      {page.items.length === 0 ? (
        <div className="mt-8">
          <CatalogEmptyState filtered={filtered} />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {page.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <CatalogPagination filters={filters} pageCount={page.pageCount} />
    </div>
  );
}

export default function CatalogPage({ searchParams }: CatalogPageProps) {
  return (
    <section className="border-b border-line">
      <Container className="py-16 lg:py-24">
        <p className="eyebrow">Catálogo</p>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
          La selección.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          Perfumes árabes y de diseñador con notas, tamaños y precios en USD. Filtra por
          marca, tipo o familia olfativa para encontrar tu próxima fragancia.
        </p>

        <Suspense
          fallback={
            <div className="mt-12 border-t border-line pt-8">
              <CatalogLoadingState />
            </div>
          }
        >
          <CatalogContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}
