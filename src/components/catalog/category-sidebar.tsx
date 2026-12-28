"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import {
  PRODUCT_GENDERS,
  PRODUCT_TYPES,
  buildCatalogHref,
  parseCatalogFilters,
  type ProductGenderFilter,
  type ProductTypeFilter,
} from "@/lib/catalog/filters";
import { genderLabels } from "@/lib/catalog/labels";
import type { CatalogFilterOption, CatalogPriceRange } from "@/lib/catalog/types";
import { formatBudgetUsd } from "@/lib/money";
import { siteNav } from "@/lib/navigation";

import { useCategorySidebar } from "./category-sidebar-provider";

type CategoryFilterOptions = {
  brands: CatalogFilterOption[];
  families: CatalogFilterOption[];
  priceRange: CatalogPriceRange;
};

type CatalogFiltersResponse = {
  ok?: boolean;
  data?: Partial<CategoryFilterOptions>;
};

type PriceBounds = {
  min: number;
  max: number;
};

const FALLBACK_PRICE_BOUNDS: PriceBounds = { min: 0, max: 100 };

function normalizePriceBounds(range: CatalogPriceRange | undefined): PriceBounds | null {
  if (
    !range ||
    typeof range.minCents !== "number" ||
    typeof range.maxCents !== "number" ||
    range.maxCents <= 0
  ) {
    return null;
  }

  const min = Math.max(0, Math.floor(range.minCents / 100));
  const max = Math.max(min + 1, Math.ceil(range.maxCents / 100));
  return { min, max };
}

export function CategorySidebar() {
  const { isOpen, closeSidebar } = useCategorySidebar();
  const router = useRouter();
  const prefix = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [options, setOptions] = useState<CategoryFilterOptions>({
    brands: [],
    families: [],
    priceRange: { minCents: null, maxCents: null },
  });
  const [priceBounds, setPriceBounds] = useState<PriceBounds | null>(null);
  const [budget, setBudget] = useState(0);
  const [isDraggingBudget, setIsDraggingBudget] = useState(false);
  const [brand, setBrand] = useState("");
  const [type, setType] = useState<ProductTypeFilter | "">("");
  const [family, setFamily] = useState("");
  const [gender, setGender] = useState<ProductGenderFilter | "">("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const params = new URLSearchParams(window.location.search);
    const current = parseCatalogFilters({
      marca: params.get("marca") ?? undefined,
      tipo: params.get("tipo") ?? undefined,
      familia: params.get("familia") ?? undefined,
      genero: params.get("genero") ?? undefined,
      disponible: params.get("disponible") ?? undefined,
      precioMax: params.get("precioMax") ?? undefined,
      q: params.get("q") ?? undefined,
    });
    const requestedBudgetDollars = current.maxPriceCents
      ? Math.ceil(current.maxPriceCents / 100)
      : null;

    let cancelled = false;
    setOptions({
      brands: [],
      families: [],
      priceRange: { minCents: null, maxCents: null },
    });
    setPriceBounds(null);
    setIsDraggingBudget(false);
    setBrand(current.brand ?? "");
    setType(current.type ?? "");
    setFamily(current.family ?? "");
    setGender(current.gender ?? "");
    setAvailableOnly(Boolean(current.available));
    setQuery(current.q ?? "");

    const applyPriceBounds = (bounds: PriceBounds | null) => {
      const nextBounds = bounds ?? FALLBACK_PRICE_BOUNDS;
      setPriceBounds(nextBounds);
      const requested = requestedBudgetDollars ?? nextBounds.max;
      setBudget(Math.min(Math.max(requested, nextBounds.min), nextBounds.max));
    };

    void fetch("/api/catalog/filters", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: CatalogFiltersResponse | null) => {
        if (cancelled || !body?.ok || !body.data) {
          if (!cancelled) applyPriceBounds(null);
          return;
        }
        setOptions({
          brands: Array.isArray(body.data.brands) ? body.data.brands : [],
          families: Array.isArray(body.data.families) ? body.data.families : [],
          priceRange: body.data.priceRange ?? { minCents: null, maxCents: null },
        });
        applyPriceBounds(normalizePriceBounds(body.data.priceRange));
      })
      .catch(() => {
        if (!cancelled) {
          applyPriceBounds(null);
        }
      });

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      cancelled = true;
      if (dialog.open) {
        dialog.close();
      }
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const bounds = priceBounds ?? FALLBACK_PRICE_BOUNDS;
  const budgetPercent =
    priceBounds === null
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            ((budget - bounds.min) / Math.max(1, bounds.max - bounds.min)) * 100,
          ),
        );
  const budgetLabel = formatBudgetUsd(Math.round(budget * 100));
  const sliderStyle = { "--p": `${budgetPercent}%` } as CSSProperties;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const maxPrice = priceBounds && budget < priceBounds.max ? String(budget) : undefined;
    router.push(
      buildCatalogHref({
        brand: brand || undefined,
        type: type || undefined,
        family: family || undefined,
        gender: gender || undefined,
        available: availableOnly ? "1" : undefined,
        maxPrice,
        q: query || undefined,
      }),
    );
    closeSidebar();
  }

  const inputClass =
    "mt-1.5 w-full border border-line bg-ink px-3 py-2.5 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold";
  const labelClass =
    "block text-[0.52rem] font-semibold tracking-[0.24em] text-gold uppercase";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="category-sidebar-title"
      data-testid="category-sidebar"
      className="sidebar-panel fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-dvh w-full max-w-[22.5rem] border-0 border-r border-line bg-ink p-0 text-ivory backdrop:bg-ink/80"
      onCancel={(event) => {
        event.preventDefault();
        closeSidebar();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeSidebar();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <p className="eyebrow text-[0.5rem]">Explora</p>
            <h2
              id="category-sidebar-title"
              className="mt-2 font-display text-2xl leading-none font-light text-ivory"
            >
              Categorías y filtros
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Cerrar categorías y filtros"
            className="flex size-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <form
            action="/catalogo"
            method="get"
            role="search"
            aria-label="Filtrar catálogo"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div>
              <label htmlFor={`${prefix}-q`} className={labelClass}>
                Buscar
              </label>
              <input
                id={`${prefix}-q`}
                name="q"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={80}
                placeholder="Nombre o marca"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor={`${prefix}-brand`} className={labelClass}>
                Marca
              </label>
              <select
                id={`${prefix}-brand`}
                name="marca"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className={inputClass}
              >
                <option value="">Todas las marcas</option>
                {options.brands.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={`${prefix}-type`} className={labelClass}>
                  Tipo
                </label>
                <select
                  id={`${prefix}-type`}
                  name="tipo"
                  value={type}
                  onChange={(event) =>
                    setType(event.target.value as ProductTypeFilter | "")
                  }
                  className={inputClass}
                >
                  <option value="">Todos</option>
                  {PRODUCT_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option === "arabe" ? "Árabes" : "Diseñador"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${prefix}-gender`} className={labelClass}>
                  Género
                </label>
                <select
                  id={`${prefix}-gender`}
                  name="genero"
                  value={gender}
                  onChange={(event) =>
                    setGender(event.target.value as ProductGenderFilter | "")
                  }
                  className={inputClass}
                >
                  <option value="">Todos</option>
                  {PRODUCT_GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {genderLabels[option]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor={`${prefix}-family`} className={labelClass}>
                Familia olfativa
              </label>
              <select
                id={`${prefix}-family`}
                name="familia"
                value={family}
                onChange={(event) => setFamily(event.target.value)}
                className={inputClass}
              >
                <option value="">Todas las familias</option>
                {options.families.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${prefix}-available`} className={labelClass}>
                Disponibilidad
              </label>
              <select
                id={`${prefix}-available`}
                name="disponible"
                value={availableOnly ? "1" : ""}
                onChange={(event) => setAvailableOnly(event.target.value === "1")}
                className={inputClass}
              >
                <option value="">Todos los productos</option>
                <option value="1">Solo disponibles</option>
              </select>
            </div>

            <fieldset className="min-w-0 border-t border-line pt-4">
              <legend className={labelClass}>Presupuesto máximo (USD)</legend>
              {priceBounds ? (
                <div
                  className="budget-slider"
                  data-dragging={isDraggingBudget}
                  style={sliderStyle}
                >
                  <div className="budget-control">
                    <span className="budget-bubble" aria-hidden>
                      {budgetLabel}
                    </span>
                    <input
                      id={`${prefix}-max-price`}
                      name="precioMax"
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      step={1}
                      value={budget}
                      onChange={(event) => setBudget(Number(event.target.value))}
                      onPointerDown={(event) => {
                        event.currentTarget.setPointerCapture(event.pointerId);
                        setIsDraggingBudget(true);
                      }}
                      onPointerUp={(event) => {
                        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                          event.currentTarget.releasePointerCapture(event.pointerId);
                        }
                        setIsDraggingBudget(false);
                      }}
                      onPointerCancel={() => setIsDraggingBudget(false)}
                      onLostPointerCapture={() => setIsDraggingBudget(false)}
                      onBlur={() => setIsDraggingBudget(false)}
                      aria-label="Presupuesto máximo (USD)"
                      aria-valuetext={budgetLabel}
                      className="budget-range"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[0.5rem] tracking-[0.12em] text-muted uppercase">
                    <span>{formatBudgetUsd(priceBounds.min * 100)}</span>
                    <span>{budget >= priceBounds.max ? "Sin límite" : "Hasta"}</span>
                    <span>{formatBudgetUsd(priceBounds.max * 100)}</span>
                  </div>
                </div>
              ) : (
                <div className="budget-slider" aria-hidden>
                  <div className="budget-slider-skeleton" />
                  <p className="mt-2 text-xs text-muted">Cargando rango de precios…</p>
                </div>
              )}
            </fieldset>

            <div className="space-y-2.5 border-t border-line pt-4">
              <Button type="submit" className="w-full py-3">
                Aplicar filtros
              </Button>
              <Link
                href="/catalogo"
                onClick={closeSidebar}
                className="block text-center text-[0.56rem] font-semibold tracking-[0.22em] text-gold uppercase underline-offset-4 hover:underline"
              >
                Limpiar
              </Link>
            </div>
          </form>

          <nav
            aria-label="Navegación móvil"
            className="mt-5 border-t border-line pt-4 lg:hidden"
          >
            <p className={labelClass}>Navegación</p>
            <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-2">
              {siteNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeSidebar}
                    className="text-[0.6rem] tracking-[0.16em] text-muted uppercase transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </dialog>
  );
}
