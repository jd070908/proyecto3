"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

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
import type { CatalogFilterOption } from "@/lib/catalog/types";
import { siteNav } from "@/lib/navigation";

import { useCategorySidebar } from "./category-sidebar-provider";

type CategoryFilterOptions = {
  brands: CatalogFilterOption[];
  families: CatalogFilterOption[];
};

type CatalogFiltersResponse = {
  ok?: boolean;
  data?: Partial<CategoryFilterOptions>;
};

function formatPriceInput(cents: number | undefined): string {
  if (!cents) return "";
  const dollars = Math.floor(cents / 100);
  const remainder = cents % 100;
  return remainder === 0
    ? String(dollars)
    : `${dollars}.${String(remainder).padStart(2, "0")}`;
}

export function CategorySidebar() {
  const { isOpen, closeSidebar } = useCategorySidebar();
  const router = useRouter();
  const prefix = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [options, setOptions] = useState<CategoryFilterOptions>({
    brands: [],
    families: [],
  });
  const [brand, setBrand] = useState("");
  const [type, setType] = useState<ProductTypeFilter | "">("");
  const [family, setFamily] = useState("");
  const [gender, setGender] = useState<ProductGenderFilter | "">("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    let cancelled = false;
    void fetch("/api/catalog/filters", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: CatalogFiltersResponse | null) => {
        if (cancelled || !body?.ok || !body.data) return;
        setOptions({
          brands: Array.isArray(body.data.brands) ? body.data.brands : [],
          families: Array.isArray(body.data.families) ? body.data.families : [],
        });
      })
      .catch(() => {
        // Si falla la carga de opciones, los filtros de texto y precio siguen disponibles.
      });

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const params = new URLSearchParams(window.location.search);
    const current = parseCatalogFilters({
      marca: params.get("marca") ?? undefined,
      tipo: params.get("tipo") ?? undefined,
      familia: params.get("familia") ?? undefined,
      genero: params.get("genero") ?? undefined,
      disponible: params.get("disponible") ?? undefined,
      precioMin: params.get("precioMin") ?? undefined,
      precioMax: params.get("precioMax") ?? undefined,
      q: params.get("q") ?? undefined,
    });
    setBrand(current.brand ?? "");
    setType(current.type ?? "");
    setFamily(current.family ?? "");
    setGender(current.gender ?? "");
    setAvailableOnly(Boolean(current.available));
    setMinPrice(formatPriceInput(current.minPriceCents));
    setMaxPrice(formatPriceInput(current.maxPriceCents));
    setQuery(current.q ?? "");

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      buildCatalogHref({
        brand: brand || undefined,
        type: type || undefined,
        family: family || undefined,
        gender: gender || undefined,
        available: availableOnly ? "1" : undefined,
        minPrice: minPrice.trim() || undefined,
        maxPrice: maxPrice.trim() || undefined,
        q: query || undefined,
      }),
    );
    closeSidebar();
  }

  const inputClass =
    "mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold";
  const labelClass =
    "block text-[0.56rem] font-semibold tracking-[0.26em] text-gold uppercase";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="category-sidebar-title"
      data-testid="category-sidebar"
      className="sidebar-panel fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-dvh w-full max-w-md border-0 border-r border-line bg-ink p-0 text-ivory backdrop:bg-ink/80"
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
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
          <div>
            <p className="eyebrow">Explora</p>
            <h2
              id="category-sidebar-title"
              className="mt-3 font-display text-3xl leading-none font-light text-ivory"
            >
              Categorías y filtros
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Cerrar categorías y filtros"
            className="flex size-10 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <form
            action="/catalogo"
            method="get"
            role="search"
            aria-label="Filtrar catálogo"
            onSubmit={handleSubmit}
            className="space-y-5"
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
                <option value="">Todos los tipos</option>
                {PRODUCT_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {option === "arabe" ? "Árabes" : "Diseñador"}
                  </option>
                ))}
              </select>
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
                <option value="">Todos los géneros</option>
                {PRODUCT_GENDERS.map((option) => (
                  <option key={option} value={option}>
                    {genderLabels[option]}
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

            <fieldset>
              <legend className={labelClass}>Rango de precio</legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${prefix}-min-price`}
                    className="block text-[0.52rem] tracking-[0.12em] text-muted uppercase"
                  >
                    Precio mínimo (USD)
                  </label>
                  <input
                    id={`${prefix}-min-price`}
                    name="precioMin"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="99999"
                    step="0.01"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    placeholder="40"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${prefix}-max-price`}
                    className="block text-[0.52rem] tracking-[0.12em] text-muted uppercase"
                  >
                    Precio máximo (USD)
                  </label>
                  <input
                    id={`${prefix}-max-price`}
                    name="precioMax"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="99999"
                    step="0.01"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    placeholder="70"
                    className={inputClass}
                  />
                </div>
              </div>
            </fieldset>

            <div className="space-y-3 border-t border-line pt-5">
              <Button type="submit" className="w-full">
                Aplicar filtros
              </Button>
              <Link
                href="/catalogo"
                onClick={closeSidebar}
                className="block text-center text-[0.58rem] font-semibold tracking-[0.22em] text-gold uppercase underline-offset-4 hover:underline"
              >
                Limpiar
              </Link>
            </div>
          </form>

          <nav
            aria-label="Navegación móvil"
            className="mt-8 border-t border-line pt-6 lg:hidden"
          >
            <p className={labelClass}>Navegación</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {siteNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeSidebar}
                    className="text-[0.66rem] tracking-[0.2em] text-muted uppercase transition-colors hover:text-gold"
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
