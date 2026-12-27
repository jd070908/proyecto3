import Image from "next/image";
import type { CSSProperties } from "react";

import { HeroTopography } from "@/components/home/hero-topography";
import { Container } from "@/components/ui/container";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import {
  concentrationLabels,
  genderLabels,
  productTypeLabels,
} from "@/lib/catalog/labels";
import type { CatalogProductDetail } from "@/lib/catalog/types";
import { formatSizeMl, formatUsd } from "@/lib/money";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type PerfumeUnfoldProps = {
  product: CatalogProductDetail;
};

const BOTTLE_LAYER_COUNT = 9;
const BOTTLE_LAYERS = Array.from({ length: BOTTLE_LAYER_COUNT }, (_, index) => index);

function bottleLayerStyle(layer: number): CSSProperties {
  const progress = layer / (BOTTLE_LAYER_COUNT - 1);

  return {
    "--layer": layer,
    "--layer-alpha": (0.16 + progress * 0.48).toFixed(2),
    "--layer-mid-alpha": (0.32 + progress * 0.42).toFixed(2),
    "--layer-light-alpha": (0.1 + progress * 0.34).toFixed(2),
    "--layer-border-alpha": (0.16 + progress * 0.34).toFixed(2),
    "--layer-shadow-alpha": (0.6 - progress * 0.3).toFixed(2),
  } as CSSProperties;
}

function joinNotes(notes: string[]): string {
  return notes.join(" · ");
}

export function PerfumeUnfold({ product }: PerfumeUnfoldProps) {
  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.whatsappPhone,
    `Hola SESGO PERFUM, quiero consultar por ${product.name}.`,
  );

  const variantsLabel =
    product.variants.length > 0
      ? product.variants
          .map(
            (variant) =>
              `${formatSizeMl(variant.sizeMl)} · ${formatUsd(variant.priceCents)}`,
          )
          .join(" / ")
      : "Consultar presentaciones";

  const hasStock = product.variants.some((variant) => variant.available);
  const specs = [
    { label: "Tipo", value: productTypeLabels[product.type] },
    { label: "Familia", value: product.familyName },
    {
      label: "Género",
      value: product.gender ? genderLabels[product.gender] : "No especificado",
    },
    {
      label: "Concentración",
      value: product.concentration
        ? concentrationLabels[product.concentration]
        : "No especificada",
    },
    { label: "Presentaciones", value: variantsLabel },
    { label: "Disponibilidad", value: hasStock ? "Disponible" : "Sin stock" },
    { label: "Notas de salida", value: joinNotes(product.notesTop) },
    { label: "Notas de corazón", value: joinNotes(product.notesHeart) },
    { label: "Notas de fondo", value: joinNotes(product.notesBase) },
  ].filter((spec) => spec.value.length > 0);

  return (
    <section aria-labelledby="unfold-title" className="border-t border-line">
      <Container className="py-16 lg:py-24">
        <p className="eyebrow">Modelo 3D · Especificaciones</p>
        <h2
          id="unfold-title"
          className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.92] font-normal tracking-[-0.04em] text-ivory"
        >
          Despliegue de la fragancia
        </h2>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div
              data-testid="perfume-3d-stage"
              tabIndex={0}
              role="img"
              aria-label={`Modelo tridimensional ilustrativo de ${product.name}. Pasa el cursor o enfoca para girarlo.`}
              className="product-3d-stage group relative flex min-h-[29rem] flex-col items-center justify-center overflow-hidden border border-line bg-ink px-6 py-10 outline-none sm:min-h-[34rem]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(198,161,91,0.22),transparent_58%)]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-35"
              >
                <HeroTopography className="hero-topography-animate h-full w-full" />
              </div>

              <Image
                src="/img/brand/sesgo-logo.jpg"
                alt=""
                width={44}
                height={44}
                className="absolute top-5 left-5 z-10 size-11 border border-gold/30 object-cover opacity-80"
              />

              <div
                aria-hidden
                className="relative z-10 mt-8 flex h-[19rem] items-center justify-center"
              >
                <div className="product-3d-float">
                  <div
                    className="product-3d-bottle"
                    data-layer-count={BOTTLE_LAYER_COUNT}
                  >
                    {BOTTLE_LAYERS.map((layer) => (
                      <span
                        key={layer}
                        aria-hidden
                        data-testid="perfume-3d-layer"
                        data-layer={layer}
                        className="bottle-layer"
                        style={bottleLayerStyle(layer)}
                      />
                    ))}
                    <div className="bottle-front-detail">
                      <span className="bottle-glare" />
                      <span className="bottle-label">
                        <span className="bottle-label-brand">SESGO</span>
                        <span className="bottle-label-name">{product.name}</span>
                      </span>
                    </div>
                    <span className="bottle-neck" />
                    <span className="bottle-cap" />
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-5 w-full max-w-sm">
                <div className="flex items-center justify-between text-[0.52rem] font-semibold tracking-[0.22em] text-muted uppercase">
                  <span>0°</span>
                  <span>Pasa el cursor para girar · 360°</span>
                  <span>360°</span>
                </div>
                <div className="mt-3 h-px w-full bg-line" aria-hidden>
                  <span className="product-3d-progress block h-px w-full origin-left bg-gold" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <dl className="border-t border-line">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="group/spec relative grid gap-1 border-b border-line py-4 transition-colors duration-300 hover:bg-surface/50 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-5 sm:py-4"
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-gold transition-transform duration-300 group-hover/spec:scale-y-100"
                  />
                  <dt className="text-[0.54rem] font-semibold tracking-[0.22em] text-muted uppercase transition-colors group-hover/spec:text-gold">
                    {spec.label}
                  </dt>
                  <dd className="text-sm leading-relaxed text-ivory/90">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-sm text-xs leading-relaxed text-muted">
                Modelo tridimensional ilustrativo de referencia. El empaque final y las
                presentaciones se confirman por WhatsApp.
              </p>
              <WhatsAppLink
                href={whatsappUrl ?? "/contacto"}
                label={`Consultar por ${product.name} por WhatsApp`}
                external={Boolean(whatsappUrl)}
                variant="outline"
                className="size-12"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
