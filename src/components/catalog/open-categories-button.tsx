"use client";

import { useCategorySidebar } from "./category-sidebar-provider";

export function OpenCategoriesButton({ activeCount = 0 }: { activeCount?: number }) {
  const { openSidebar } = useCategorySidebar();

  return (
    <button
      type="button"
      onClick={openSidebar}
      data-testid="catalog-open-filters"
      className="inline-flex items-center gap-3 border border-line bg-surface/60 px-4 py-2.5 text-[0.58rem] font-semibold tracking-[0.22em] text-ivory uppercase transition-colors hover:border-gold hover:text-gold"
    >
      <span aria-hidden className="flex w-4 flex-col gap-1">
        <span className="h-px w-full bg-current" />
        <span className="h-px w-full bg-current" />
        <span className="h-px w-full bg-current" />
      </span>
      Categorías y filtros
      {activeCount > 0 ? (
        <span
          data-testid="active-filter-count"
          className="inline-flex min-w-5 items-center justify-center border border-gold bg-gold px-1.5 py-0.5 text-[0.55rem] leading-none text-ink"
        >
          {activeCount}
        </span>
      ) : null}
    </button>
  );
}
