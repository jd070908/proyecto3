"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ProductImage } from "@/components/catalog/product-image";
import { ButtonLink } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";

import { useWishlist } from "./wishlist-provider";

export function WishlistDrawer() {
  const { isOpen, closeWishlist, items, hydrated, removeItem, clearWishlist } =
    useWishlist();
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="wishlist-title"
      data-testid="wishlist-drawer"
      className="drawer-panel fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-0 border-l border-line bg-ink p-0 text-ivory backdrop:bg-ink/80"
      onCancel={(event) => {
        event.preventDefault();
        closeWishlist();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeWishlist();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">Para más adelante</p>
            <h2
              id="wishlist-title"
              className="mt-3 font-display text-2xl font-light text-ivory"
            >
              Lista de deseos
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Cerrar lista de deseos"
            className="flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {!hydrated ? (
            <p role="status" className="text-sm text-muted">
              Cargando tu lista de deseos…
            </p>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <p className="eyebrow">Lista de deseos</p>
              <p className="mt-5 font-display text-2xl font-light text-ivory">
                Aún no guardas fragancias.
              </p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
                Usa el corazón de una fragancia para guardarla y encontrarla aquí cuando
                quieras volver a ella.
              </p>
              <div className="mt-7">
                <ButtonLink href="/catalogo" onClick={closeWishlist}>
                  Explorar catálogo
                </ButtonLink>
              </div>
            </div>
          ) : (
            <ul aria-label="Fragancias en tu lista de deseos" className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.slug}
                  data-testid="wishlist-item"
                  className="flex gap-4 border border-line bg-surface/60 p-3"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden bg-ink-soft">
                    <ProductImage src={item.imageUrl} alt={item.imageAlt} sizes="80px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase">
                      {item.brandName}
                    </p>
                    <Link
                      href={`/perfumes/${item.slug}`}
                      onClick={closeWishlist}
                      className="mt-1 block font-display text-xl leading-tight font-light text-ivory transition-colors hover:text-gold"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/perfumes/${item.slug}`}
                        onClick={closeWishlist}
                        className="text-[0.55rem] font-semibold tracking-[0.18em] text-gold uppercase underline-offset-4 hover:underline"
                      >
                        Ver ficha
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.slug)}
                        aria-label={`Quitar ${item.name} de la lista de deseos`}
                        className="text-[0.55rem] font-semibold tracking-[0.18em] text-muted uppercase underline-offset-4 hover:text-gold hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hydrated && items.length > 0 ? (
          <div className="border-t border-line px-5 py-4 sm:px-6">
            <p className="text-xs leading-relaxed text-muted">
              Precios y disponibilidad se confirman en la ficha de cada fragancia.
            </p>
            <button
              type="button"
              onClick={clearWishlist}
              className="mt-3 text-[0.55rem] font-semibold tracking-[0.2em] text-muted uppercase underline-offset-4 hover:text-gold hover:underline"
            >
              Vaciar lista de deseos
            </button>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
