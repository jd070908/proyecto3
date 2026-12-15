"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  PRODUCT_GENDERS,
  PRODUCT_TYPES,
  buildCatalogHref,
  hasActiveFilters,
  type CatalogFilters,
  type ProductGenderFilter,
  type ProductTypeFilter,
} from "@/lib/catalog/filters";
import { genderLabels } from "@/lib/catalog/labels";
import type { CatalogFilterOption } from "@/lib/catalog/types";

type CatalogFiltersProps = {
  filters: CatalogFilters;
  options: {
    brands: CatalogFilterOption[];
    families: CatalogFilterOption[];
  };
};

export function CatalogFilters({ filters, options }: CatalogFiltersProps) {
  const router = useRouter();
  const prefix = useId();
  const [brand, setBrand] = useState(filters.brand ?? "");
  const [type, setType] = useState<ProductTypeFilter | "">(filters.type ?? "");
  const [family, setFamily] = useState(filters.family ?? "");
  const [gender, setGender] = useState<ProductGenderFilter | "">(filters.gender ?? "");
  const [availableOnly, setAvailableOnly] = useState(Boolean(filters.available));
  const [query, setQuery] = useState(filters.q ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      buildCatalogHref({
        brand: brand || undefined,
        type: type || undefined,
        family: family || undefined,
        gender: gender || undefined,
        available: availableOnly ? "1" : undefined,
        q: query || undefined,
      }),
    );
  }

  const active = hasActiveFilters(filters);

  return (
    <form
      action="/catalogo"
      method="get"
      role="search"
      aria-label="Filtrar catálogo"
      onSubmit={handleSubmit}
      className="space-y-6 border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-light text-ivory">Filtros</h2>
        {active ? (
          <Link
            href="/catalogo"
            className="text-[0.58rem] font-semibold tracking-[0.22em] text-gold uppercase underline-offset-4 hover:underline"
          >
            Limpiar
          </Link>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={`${prefix}-q`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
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
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold"
        />
      </div>

      <div>
        <label
          htmlFor={`${prefix}-brand`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
          Marca
        </label>
        <select
          id={`${prefix}-brand`}
          name="marca"
          value={brand}
          onChange={(event) => setBrand(event.target.value)}
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none focus:border-gold"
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
        <label
          htmlFor={`${prefix}-type`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
          Tipo
        </label>
        <select
          id={`${prefix}-type`}
          name="tipo"
          value={type}
          onChange={(event) => setType(event.target.value as ProductTypeFilter | "")}
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none focus:border-gold"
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
        <label
          htmlFor={`${prefix}-family`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
          Familia olfativa
        </label>
        <select
          id={`${prefix}-family`}
          name="familia"
          value={family}
          onChange={(event) => setFamily(event.target.value)}
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none focus:border-gold"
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
        <label
          htmlFor={`${prefix}-gender`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
          Género
        </label>
        <select
          id={`${prefix}-gender`}
          name="genero"
          value={gender}
          onChange={(event) => setGender(event.target.value as ProductGenderFilter | "")}
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none focus:border-gold"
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
        <label
          htmlFor={`${prefix}-available`}
          className="block text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase"
        >
          Disponibilidad
        </label>
        <select
          id={`${prefix}-available`}
          name="disponible"
          value={availableOnly ? "1" : ""}
          onChange={(event) => setAvailableOnly(event.target.value === "1")}
          className="mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none focus:border-gold"
        >
          <option value="">Todos los productos</option>
          <option value="1">Solo disponibles</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" className="w-full sm:w-auto">
          Aplicar filtros
        </Button>
      </div>
    </form>
  );
}
