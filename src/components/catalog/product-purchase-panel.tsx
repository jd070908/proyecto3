"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatSizeMl, formatUsd } from "@/lib/money";
import type { CatalogProductVariant } from "@/lib/catalog/types";

type ProductPurchasePanelProps = {
  variants: CatalogProductVariant[];
};

export function ProductPurchasePanel({ variants }: ProductPurchasePanelProps) {
  const radioGroupName = useId();
  const { addItem, openCart } = useCart();
  const initialVariant =
    variants.find((variant) => variant.available) ?? variants[0] ?? null;
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? "");
  const selected =
    variants.find((variant) => variant.id === selectedId) ?? initialVariant;

  if (!selected) {
    return (
      <div className="border border-line bg-surface p-6">
        <p className="text-sm text-muted">
          Este producto no tiene tamaños disponibles por el momento. Escríbenos para
          consultar reposición.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-line bg-surface p-6 sm:p-8">
      <fieldset>
        <legend className="text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
          Elige tu tamaño
        </legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {variants.map((variant) => {
            const id = `${radioGroupName}-${variant.id}`;
            return (
              <label
                key={variant.id}
                htmlFor={id}
                className="grid cursor-pointer gap-2 border border-line p-4 transition-colors hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gold/10"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <input
                      id={id}
                      type="radio"
                      name={radioGroupName}
                      value={variant.id}
                      checked={selectedId === variant.id}
                      onChange={() => setSelectedId(variant.id)}
                      className="size-4 accent-[#c6a15b]"
                    />
                    <span className="font-display text-2xl leading-none font-light text-ivory">
                      {formatSizeMl(variant.sizeMl)}
                    </span>
                  </span>
                  <span
                    className={
                      variant.available
                        ? "pt-0.5 text-[0.55rem] tracking-[0.18em] text-gold uppercase"
                        : "pt-0.5 text-[0.55rem] tracking-[0.18em] text-muted uppercase"
                    }
                  >
                    {variant.available ? "Disponible" : "Sin stock"}
                  </span>
                </span>
                <span className="pl-[1.625rem] text-sm text-muted">
                  {formatUsd(variant.priceCents)}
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
        <Button
          type="button"
          data-testid="product-cta"
          disabled={!selected.available}
          onClick={() => {
            addItem(selected.id, 1);
            openCart();
          }}
          className="w-full"
        >
          {selected.available ? "Agregar al carrito" : "Sin stock"}
        </Button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Precios en USD. La disponibilidad final y los métodos de pago se confirman al
        coordinar tu pedido por WhatsApp.
      </p>
    </div>
  );
}
