"use client";

import { useId, useState } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { formatSizeMl, formatUsd } from "@/lib/money";
import type { CatalogProductVariant } from "@/lib/catalog/types";

type ProductPurchasePanelProps = {
  productName: string;
  variants: CatalogProductVariant[];
  contactUrls: Record<string, string | null>;
};

export function ProductPurchasePanel({
  productName,
  variants,
  contactUrls,
}: ProductPurchasePanelProps) {
  const radioGroupName = useId();
  const initialVariant =
    variants.find((variant) => variant.available) ?? variants[0] ?? null;
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? "");
  const selected =
    variants.find((variant) => variant.id === selectedId) ?? initialVariant;

  if (!selected) {
    return (
      <div className="border border-line bg-surface p-6">
        <p className="text-sm text-muted">
          Este producto no tiene tamaños disponibles por el momento. Escribinos para
          consultar reposición.
        </p>
      </div>
    );
  }

  const contactUrl = contactUrls[selected.id] ?? null;

  return (
    <div className="border border-line bg-surface p-6 sm:p-8">
      <fieldset>
        <legend className="text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
          Elegí tu tamaño
        </legend>
        <div className="mt-4 space-y-3">
          {variants.map((variant) => {
            const id = `${radioGroupName}-${variant.id}`;
            return (
              <label
                key={variant.id}
                htmlFor={id}
                className="flex cursor-pointer items-center justify-between gap-4 border border-line px-4 py-3 transition-colors hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gold/10"
              >
                <span className="flex items-center gap-3">
                  <input
                    id={id}
                    type="radio"
                    name={radioGroupName}
                    value={variant.id}
                    checked={selectedId === variant.id}
                    onChange={() => setSelectedId(variant.id)}
                    className="size-4 accent-[#c6a15b]"
                  />
                  <span className="text-sm text-ivory">
                    {formatSizeMl(variant.sizeMl)}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-medium text-ivory">
                    {formatUsd(variant.priceCents)}
                  </span>
                  <span
                    className={
                      variant.available
                        ? "block text-[0.55rem] tracking-[0.18em] text-gold uppercase"
                        : "block text-[0.55rem] tracking-[0.18em] text-muted uppercase"
                    }
                  >
                    {variant.available ? "Disponible" : "Sin stock"}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="text-[0.55rem] tracking-[0.24em] text-muted uppercase">
            Precio seleccionado
          </p>
          <p
            data-testid="selected-price"
            className="mt-1 font-display text-3xl font-light text-ivory"
          >
            {formatUsd(selected.priceCents)}
          </p>
        </div>
        <span
          data-testid="selected-availability"
          className={
            selected.available
              ? "text-[0.55rem] font-semibold tracking-[0.2em] text-gold uppercase"
              : "text-[0.55rem] font-semibold tracking-[0.2em] text-muted uppercase"
          }
        >
          {selected.available ? "Disponible" : "Sin stock"}
        </span>
      </div>

      <div className="mt-6">
        {!selected.available ? (
          <Button
            type="button"
            disabled
            data-testid="product-cta"
            aria-label={`${productName} sin stock`}
            className="w-full"
          >
            Sin stock
          </Button>
        ) : contactUrl ? (
          <ButtonLink
            href={contactUrl}
            external
            data-testid="product-cta"
            className="w-full"
          >
            Consultar por WhatsApp
          </ButtonLink>
        ) : (
          <ButtonLink href="/contacto" data-testid="product-cta" className="w-full">
            Consultar disponibilidad
          </ButtonLink>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Precios en USD. La disponibilidad exacta y los métodos de pago se confirman al
        coordinar tu pedido.
      </p>
    </div>
  );
}
