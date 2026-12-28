"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { CART_MAX_QUANTITY } from "@/lib/cart/storage";
import { formatSizeMl } from "@/lib/money";

type AddToCartButtonProps = {
  productName: string;
  variantId: string | null;
  sizeMl?: number | null;
};

type QuantityAnimation = {
  id: number;
  from: number | null;
  to: number;
  direction: "up" | "down";
};

function totalAnnouncement(total: number): string {
  return `Total en el carrito: ${total} ${total === 1 ? "unidad" : "unidades"}.`;
}

export function AddToCartButton({
  productName,
  variantId,
  sizeMl = null,
}: AddToCartButtonProps) {
  const { items, count, addItem, setQuantity, removeItem } = useCart();
  const quantity = variantId
    ? (items.find((item) => item.variantId === variantId)?.quantity ?? 0)
    : 0;
  const animationTimeout = useRef<number | null>(null);
  const [animation, setAnimation] = useState<QuantityAnimation | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(
    () => () => {
      if (animationTimeout.current) {
        window.clearTimeout(animationTimeout.current);
      }
    },
    [],
  );

  function playQuantityAnimation(
    from: number | null,
    to: number,
    direction: "up" | "down",
  ) {
    if (animationTimeout.current) {
      window.clearTimeout(animationTimeout.current);
    }
    const id = Date.now();
    setAnimation({ id, from, to, direction });
    animationTimeout.current = window.setTimeout(() => {
      setAnimation(null);
    }, 300);
  }

  if (!variantId) {
    return (
      <button
        type="button"
        disabled
        aria-label={`Sin stock: ${productName}`}
        className="add-to-cart add-to-cart-disabled"
      >
        Sin stock
      </button>
    );
  }

  const isStepper = quantity > 0;
  const sizeLabel = sizeMl ? ` (${formatSizeMl(sizeMl)})` : "";
  const addLabel = `Agregar ${productName}${sizeLabel} al carrito`;

  function handleAdd() {
    if (!variantId) return;
    addItem(variantId, 1);
    playQuantityAnimation(null, 1, "up");
    setAnnouncement(`${productName}: 1 en el carrito. ${totalAnnouncement(count + 1)}`);
  }

  function handleIncrement() {
    if (!variantId || quantity >= CART_MAX_QUANTITY) return;
    setQuantity(variantId, quantity + 1);
    playQuantityAnimation(quantity, quantity + 1, "up");
    setAnnouncement(
      `${productName}: ${quantity + 1} en el carrito. ${totalAnnouncement(count + 1)}`,
    );
  }

  function handleDecrement() {
    if (!variantId) return;
    if (quantity <= 1) {
      removeItem(variantId);
      if (animationTimeout.current) {
        window.clearTimeout(animationTimeout.current);
      }
      setAnimation(null);
      setAnnouncement(
        `${productName} se quitó del carrito. ${totalAnnouncement(Math.max(0, count - 1))}`,
      );
      return;
    }
    setQuantity(variantId, quantity - 1);
    playQuantityAnimation(quantity, quantity - 1, "down");
    setAnnouncement(
      `${productName}: ${quantity - 1} en el carrito. ${totalAnnouncement(
        Math.max(0, count - 1),
      )}`,
    );
  }

  return (
    <div className="add-to-cart-wrap">
      <div
        data-testid="add-to-cart"
        data-mode={isStepper ? "stepper" : "button"}
        data-quantity={quantity}
        className="add-to-cart"
      >
        <button
          type="button"
          tabIndex={isStepper ? -1 : 0}
          disabled={isStepper}
          aria-hidden={isStepper ? true : undefined}
          aria-label={addLabel}
          onClick={handleAdd}
          className="add-to-cart-trigger"
        >
          Agregar
        </button>

        <div
          role="group"
          aria-label={`Cantidad de ${productName} en el carrito`}
          aria-hidden={!isStepper ? true : undefined}
          className="add-to-cart-stepper"
        >
          <button
            type="button"
            aria-label={`Quitar una unidad de ${productName}`}
            data-testid="add-to-cart-minus"
            tabIndex={isStepper ? 0 : -1}
            disabled={!isStepper}
            onClick={handleDecrement}
            className="add-to-cart-step"
          >
            −
          </button>
          <span
            data-testid="add-to-cart-quantity"
            aria-hidden
            className="add-to-cart-quantity"
          >
            {animation && animation.from !== null ? (
              <>
                <span
                  key={`out-${animation.id}`}
                  className={`qty-out-${animation.direction}`}
                >
                  {animation.from}
                </span>
                <span
                  key={`in-${animation.id}`}
                  className={`qty-in-${animation.direction}`}
                >
                  {animation.to}
                </span>
              </>
            ) : (
              <span key={`quantity-${quantity}`}>{quantity}</span>
            )}
          </span>
          <button
            type="button"
            aria-label={`Agregar una unidad de ${productName}`}
            data-testid="add-to-cart-plus"
            tabIndex={isStepper ? 0 : -1}
            disabled={!isStepper || quantity >= CART_MAX_QUANTITY}
            onClick={handleIncrement}
            className="add-to-cart-step"
          >
            +
          </button>
        </div>
      </div>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="add-to-cart-announcement"
        className="sr-only"
      >
        {announcement}
      </span>
    </div>
  );
}
