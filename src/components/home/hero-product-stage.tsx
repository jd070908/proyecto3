"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

import { ProductImage } from "@/components/catalog/product-image";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRightIcon, RouteIcon, ShieldCheckIcon } from "@/components/ui/icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/cn";

type HeroProduct = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  familyName: string;
  type: "arabe" | "disenador";
  priceFromCents: number | null;
  variantCount: number;
  primaryImage: {
    url: string;
    alt: string;
  };
};

type HeroProductStageProps = {
  products: HeroProduct[];
  whatsappUrl: string | null;
};

function slideOffset(index: number, activeIndex: number, total: number): -1 | 0 | 1 {
  if (index === activeIndex) return 0;
  if (total <= 2) return index < activeIndex ? -1 : 1;
  const normalized = (index - activeIndex + total) % total;
  return normalized === 1 ? 1 : -1;
}

function priceLabel(product: HeroProduct): string {
  if (product.priceFromCents === null) {
    return "Consultar precio";
  }
  return `${product.variantCount > 1 ? "Desde " : ""}${formatUsd(product.priceFromCents)}`;
}

type SwipeGesture = {
  pointerId: number;
  startX: number;
  startY: number;
};

const SWIPE_THRESHOLD_PX = 45;
const SWIPE_CLICK_GUARD_MS = 350;

export function HeroProductStage({ products, whatsappUrl }: HeroProductStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeRef = useRef<SwipeGesture | null>(null);
  const lastSwipeAtRef = useRef(0);
  const total = products.length;

  useEffect(() => {
    if (paused || total < 2) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [activeIndex, paused, total]);

  if (total === 0) {
    return (
      <div className="relative z-10 border-y border-line bg-ink/60">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 px-5 py-24 sm:px-8">
          <p className="eyebrow">Selección destacada</p>
          <p className="max-w-2xl font-display text-4xl leading-[0.95] font-light text-ivory sm:text-6xl">
            Estamos preparando la próxima selección de fragancias.
          </p>
          <ButtonLink href="/catalogo">Explorar el catálogo</ButtonLink>
        </div>
      </div>
    );
  }

  const safeIndex = activeIndex % total;
  const activeProduct = products[safeIndex] ?? products[0];

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + total) % total);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % total);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (swipeRef.current) return;

    swipeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const gesture = swipeRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    swipeRef.current = null;

    if (cancelled) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    const isHorizontal = Math.abs(deltaX) >= SWIPE_THRESHOLD_PX;
    const isMostlyHorizontal = Math.abs(deltaX) > Math.abs(deltaY) * 1.2;

    if (!isHorizontal || !isMostlyHorizontal) return;

    if (deltaX < 0) {
      showNext();
    } else {
      showPrevious();
    }
    lastSwipeAtRef.current = Date.now();
  }

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (Date.now() - lastSwipeAtRef.current < SWIPE_CLICK_GUARD_MS) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  return (
    <div
      className="relative z-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative mx-auto grid max-w-[92rem] items-center gap-8 px-5 py-12 sm:px-8 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-14">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <p className="eyebrow">Selección destacada</p>

          <div key={activeProduct.id} className="hero-copy-in mt-8">
            <p className="text-[0.62rem] font-semibold tracking-[0.3em] text-gold uppercase">
              {activeProduct.brandName}
            </p>
            <h2 className="mt-3 max-w-[26rem] font-display text-[clamp(3rem,6.5vw,6rem)] leading-[0.86] font-normal tracking-[-0.03em] text-ivory">
              {activeProduct.name}
            </h2>
            <p className="mt-5 font-display text-2xl font-normal text-gold-soft sm:text-3xl">
              {priceLabel(activeProduct)}
            </p>
            <p className="mt-2 text-[0.58rem] tracking-[0.22em] text-muted uppercase">
              {activeProduct.familyName} ·{" "}
              {activeProduct.type === "arabe" ? "Árabe" : "Diseñador"}
            </p>
          </div>

          <ul
            aria-label="Sellos de confianza"
            className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-5 text-[0.58rem] font-semibold tracking-[0.18em] text-ivory uppercase"
          >
            <li className="flex items-center gap-2.5">
              <ShieldCheckIcon className="size-4 text-gold" />
              <span>100% originales</span>
            </li>
            <li className="flex items-center gap-2.5">
              <RouteIcon className="size-4 text-gold" />
              <span>Envíos a todo el país</span>
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/catalogo" className="px-7 py-3.5">
              Explorar fragancias
              <ArrowRightIcon className="size-4" />
            </ButtonLink>
            <WhatsAppLink
              href={whatsappUrl ?? "/contacto"}
              label="Asesoría por WhatsApp"
              external={Boolean(whatsappUrl)}
              variant="outline"
              className="size-12 border-gold/60 text-gold hover:bg-gold hover:text-ink"
            />
          </div>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Fragancia anterior"
                className="inline-flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowRightIcon className="size-4 rotate-180" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Siguiente fragancia"
                className="inline-flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowRightIcon className="size-4" />
              </button>
            </div>

            <div className="flex items-center gap-2" aria-label="Fragancias destacadas">
              {products.map((product, index) => {
                const active = index === safeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Ver ${product.name}`}
                    aria-current={active ? "true" : undefined}
                    className="group relative py-2"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "block h-px w-9 origin-left bg-gold/30 transition-transform duration-300 sm:w-11",
                        active
                          ? "scale-x-100 bg-gold"
                          : "group-hover:scale-x-100 group-hover:bg-gold/60 group-focus-visible:scale-x-100",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <div
            data-testid="hero-product-stage"
            className="relative mx-auto aspect-square w-full max-w-[34rem] touch-pan-y select-none"
            style={{ perspective: "1200px" }}
            onPointerDown={handlePointerDown}
            onPointerUp={(event) => finishSwipe(event)}
            onPointerCancel={(event) => finishSwipe(event, true)}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                swipeRef.current = null;
              }
            }}
            onDragStart={(event) => event.preventDefault()}
            onClickCapture={handleClickCapture}
          >
            {products.map((product, index) => {
              const offset = slideOffset(index, safeIndex, total);
              const active = offset === 0;
              const transform = active
                ? "translate(-50%, -50%) translate3d(0, 0, 0) rotateY(0deg) scale(1)"
                : offset === 1
                  ? "translate(-50%, -50%) translate3d(42%, 4%, -140px) rotateY(-15deg) scale(0.72)"
                  : "translate(-50%, -50%) translate3d(-42%, 4%, -140px) rotateY(15deg) scale(0.72)";

              return (
                <Link
                  key={product.id}
                  href={`/perfumes/${product.slug}`}
                  draggable={false}
                  tabIndex={active ? 0 : -1}
                  aria-hidden={active ? undefined : true}
                  data-testid={`hero-slide-${index}`}
                  className={cn(
                    "hero-slide absolute top-1/2 left-1/2 aspect-square w-[66%] border bg-ink/95 p-2 transition-all duration-700 ease-out motion-reduce:transition-none sm:p-2.5",
                    active
                      ? "z-20 border-gold/60 opacity-100"
                      : "z-10 border-gold/20 opacity-45 hover:border-gold/40 hover:opacity-70",
                  )}
                  style={{ transform }}
                >
                  <div className="relative h-full w-full overflow-hidden bg-ink-soft">
                    <ProductImage
                      src={product.primaryImage.url}
                      alt={product.primaryImage.alt}
                      sizes="(min-width: 1024px) 34vw, 68vw"
                      preload={index === 0}
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_62%,rgba(8,8,8,0.82)_100%)]"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 py-4">
                      <span className="text-[0.5rem] font-semibold tracking-[0.24em] text-gold uppercase">
                        {product.brandName}
                      </span>
                      <span className="text-[0.5rem] tracking-[0.22em] text-ivory/80 uppercase">
                        {product.familyName}
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-1.5 -left-1.5 size-5 border-t border-l border-gold sm:size-7"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-1.5 -bottom-1.5 size-5 border-r border-b border-gold sm:size-7"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
