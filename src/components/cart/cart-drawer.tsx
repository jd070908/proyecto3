"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ProductImage } from "@/components/catalog/product-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { CART_MAX_QUANTITY } from "@/lib/cart/storage";
import { formatSizeMl, formatUsd } from "@/lib/money";
import { PAYMENT_METHODS_TEXT } from "@/lib/payments";

import { useCart } from "./cart-provider";

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    validation,
    setQuantity,
    removeItem,
    clearCart,
    retryValidation,
  } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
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

  const data = validation.data;
  const isValidating = validation.status === "loading";
  const hasLocalItems = items.length > 0;

  function trackWhatsAppClick() {
    if (!data || !data.canCheckout) return;
    void fetch("/api/intents/whatsapp-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemCount: data.itemCount,
        totalCents: data.totalCents,
      }),
      keepalive: true,
    }).catch(() => {
      // La analítica de intents no debe bloquear ni alterar el checkout.
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      className="drawer-panel fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-0 border-l border-line bg-surface p-0 text-ivory backdrop:bg-ink/80"
      onCancel={(event) => {
        event.preventDefault();
        closeCart();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeCart();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="font-display text-2xl font-light text-ivory">
            Tu carrito
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex size-9 items-center justify-center border border-line text-lg text-muted transition-colors hover:border-gold hover:text-gold"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {!hasLocalItems ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <p className="eyebrow">Carrito</p>
              <p className="mt-5 font-display text-2xl font-light text-ivory">
                Tu carrito está vacío.
              </p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
                Explora el catálogo y agrega el tamaño que prefieras.
              </p>
              <div className="mt-7">
                <ButtonLink href="/catalogo" onClick={closeCart}>
                  Explorar catálogo
                </ButtonLink>
              </div>
              <div className="mt-8">
                <Button
                  type="button"
                  disabled
                  aria-label="Comprar por WhatsApp"
                  className="size-12 px-0 py-0"
                >
                  <WhatsAppIcon className="size-[1.15rem]" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {validation.status === "error" ? (
                <div
                  role="alert"
                  className="border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200"
                >
                  <p>{validation.error ?? "No pudimos validar tu carrito."}</p>
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={retryValidation}
                      className="px-4 py-2"
                    >
                      Reintentar
                    </Button>
                  </div>
                </div>
              ) : null}

              {!data && isValidating ? (
                <p role="status" className="text-sm text-muted">
                  Validando precios y disponibilidad…
                </p>
              ) : null}

              {data ? (
                <>
                  {isValidating ? (
                    <p role="status" className="text-xs text-muted">
                      Actualizando precios y disponibilidad…
                    </p>
                  ) : null}

                  {data.items.length > 0 ? (
                    <ul aria-label="Productos en el carrito" className="space-y-4">
                      {data.items.map((item) => {
                        const localItem = items.find(
                          (entry) => entry.variantId === item.variantId,
                        );
                        const quantity = localItem?.quantity ?? item.quantity;

                        return (
                          <li
                            key={item.variantId}
                            data-testid="cart-item"
                            className="flex gap-3 border border-line p-3"
                          >
                            <div className="relative size-16 shrink-0 overflow-hidden bg-ink-soft">
                              <ProductImage
                                src={item.image.url}
                                alt={item.image.alt}
                                sizes="64px"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase">
                                {item.brandName}
                              </p>
                              <Link
                                href={`/perfumes/${item.productSlug}`}
                                onClick={closeCart}
                                className="mt-1 block font-display text-lg leading-tight font-light text-ivory transition-colors hover:text-gold"
                              >
                                {item.productName}
                              </Link>
                              <p className="mt-1 text-xs text-muted">
                                {formatSizeMl(item.sizeMl)} ·{" "}
                                {formatUsd(item.unitPriceCents)}
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <div className="inline-flex items-center border border-line">
                                  <button
                                    type="button"
                                    aria-label={`Quitar una unidad de ${item.productName}`}
                                    disabled={quantity <= 1 || isValidating}
                                    onClick={() =>
                                      setQuantity(
                                        item.variantId,
                                        Math.max(1, quantity - 1),
                                      )
                                    }
                                    className="flex size-8 items-center justify-center text-ivory transition-colors hover:bg-ink disabled:opacity-40"
                                  >
                                    −
                                  </button>
                                  <span
                                    data-testid="cart-item-quantity"
                                    className="min-w-8 px-2 text-center text-sm text-ivory"
                                  >
                                    {quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Agregar una unidad de ${item.productName}`}
                                    disabled={
                                      quantity >= CART_MAX_QUANTITY || isValidating
                                    }
                                    onClick={() =>
                                      setQuantity(item.variantId, quantity + 1)
                                    }
                                    className="flex size-8 items-center justify-center text-ivory transition-colors hover:bg-ink disabled:opacity-40"
                                  >
                                    +
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.variantId)}
                                  aria-label={`Quitar ${item.productName} del carrito`}
                                  className="text-[0.55rem] font-semibold tracking-[0.18em] text-muted uppercase underline-offset-4 hover:text-gold hover:underline"
                                >
                                  Quitar
                                </button>
                              </div>
                            </div>
                            <div className="text-right">
                              <p
                                data-testid="cart-item-subtotal"
                                className="text-sm text-ivory"
                              >
                                {formatUsd(item.subtotalCents)}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}

                  {data.rejected.length > 0 ? (
                    <div
                      role="alert"
                      className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-100"
                    >
                      <p className="font-medium">Algunos ítems necesitan atención:</p>
                      <ul className="mt-3 space-y-3">
                        {data.rejected.map((rejected) => (
                          <li
                            key={rejected.variantId}
                            data-testid="cart-rejected"
                            className="flex flex-wrap items-center justify-between gap-2"
                          >
                            <span>
                              {rejected.productName
                                ? `${rejected.brandName ?? ""} — ${rejected.productName}${
                                    rejected.sizeMl
                                      ? ` (${formatSizeMl(rejected.sizeMl)})`
                                      : ""
                                  }: `
                                : "Producto: "}
                              {rejected.message}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItem(rejected.variantId)}
                              className="text-[0.55rem] font-semibold tracking-[0.18em] text-gold uppercase underline underline-offset-4"
                            >
                              Quitar
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          )}
        </div>

        {hasLocalItems ? (
          <div className="border-t border-line px-5 py-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[0.58rem] font-semibold tracking-[0.24em] text-muted uppercase">
                Total
              </span>
              <span
                data-testid="cart-total"
                className="font-display text-3xl font-light text-ivory"
              >
                {data ? formatUsd(data.totalCents) : "—"}
              </span>
            </div>

            <div className="mt-5">
              {data?.canCheckout && data.whatsappUrl ? (
                <WhatsAppLink
                  href={data.whatsappUrl}
                  label="Comprar por WhatsApp"
                  external
                  variant="primary"
                  className="size-12"
                  onClick={trackWhatsAppClick}
                />
              ) : (
                <>
                  <Button
                    type="button"
                    disabled
                    aria-label="Comprar por WhatsApp"
                    className="size-12 px-0 py-0"
                  >
                    <WhatsAppIcon className="size-[1.15rem]" />
                  </Button>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    {isValidating
                      ? "Validando disponibilidad y precios…"
                      : validation.status === "error"
                        ? "No pudimos validar el carrito."
                        : data?.rejected.length
                          ? "Corrige los ítems marcados antes de continuar."
                          : data && data.items.length > 0 && !data.whatsappUrl
                            ? "El checkout por WhatsApp no está configurado. Escríbenos desde contacto."
                            : "Agrega un producto disponible para continuar."}
                  </p>
                  {data && data.items.length > 0 && !data.whatsappUrl ? (
                    <Link
                      href="/contacto"
                      onClick={closeCart}
                      className="mt-3 inline-block text-xs text-gold underline underline-offset-4 hover:text-gold-soft"
                    >
                      Ir a contacto
                    </Link>
                  ) : null}
                </>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Pagos: {PAYMENT_METHODS_TEXT}. Los datos se confirman por WhatsApp.
            </p>

            <button
              type="button"
              onClick={clearCart}
              className="mt-4 text-[0.55rem] font-semibold tracking-[0.2em] text-muted uppercase underline-offset-4 hover:text-gold hover:underline"
            >
              Vaciar carrito
            </button>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
