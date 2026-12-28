import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ProductCard } from "@/components/catalog/product-card";
import { HomeParallaxBackground } from "@/components/home/home-parallax-background";
import { HeroProductStage } from "@/components/home/hero-product-stage";
import { TopographyWindow } from "@/components/home/topography-window";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon } from "@/components/ui/icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { getBrandLogoUrl } from "@/lib/catalog/brand-logos";
import {
  getCachedBrandCatalogSummaries,
  getCachedFeaturedCatalogProducts,
  getCachedRecentCatalogProducts,
} from "@/lib/catalog/cached";
import { buildOrganizationJsonLd, toAbsoluteUrl } from "@/lib/catalog/jsonld";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const homeDescription =
  "Perfumería árabe y de diseñador en Venezuela: fragancias 100% originales, envíos a todo el país y asesoría personal por WhatsApp.";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: homeDescription,
  openGraph: {
    url: "/",
    siteName: siteConfig.name,
    title: "SESGO PERFUM — Perfumería árabe y de diseñador",
    description: homeDescription,
  },
};

const whatsappUrl = buildWhatsAppUrl(
  siteConfig.whatsappPhone,
  "Hola SESGO PERFUM, quiero asesoría para elegir un perfume.",
);

const organizationJsonLd = buildOrganizationJsonLd({
  name: siteConfig.name,
  url: siteConfig.url,
  logoUrl: toAbsoluteUrl("/img/brand/sesgo-logo.jpg", siteConfig.url),
  description: siteConfig.description,
});

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default async function HomePage() {
  const [featuredProducts, recentProducts, brandSummaries] = await Promise.all([
    getCachedFeaturedCatalogProducts(3),
    getCachedRecentCatalogProducts(4),
    getCachedBrandCatalogSummaries(),
  ]);

  const heroProducts =
    featuredProducts.length > 0 ? featuredProducts : recentProducts.slice(0, 3);
  const totalAvailable = brandSummaries.reduce(
    (total, brand) => total + brand.availableCount,
    0,
  );
  const brandSummaryLabel = `${pluralize(brandSummaries.length, "marca", "marcas")} · ${pluralize(
    totalAvailable,
    "fragancia disponible",
    "fragancias disponibles",
  )}`;

  return (
    <>
      <JsonLd data={organizationJsonLd} />

      <div
        data-testid="home-page"
        className="home-page relative isolate overflow-hidden bg-ink"
      >
        <HomeParallaxBackground />

        <div className="relative z-10">
          <section aria-labelledby="hero-title" className="relative overflow-hidden">
            <h1 id="hero-title" className="sr-only font-display">
              SESGO PERFUM — Perfumería árabe y de diseñador
            </h1>

            <HeroProductStage products={heroProducts} whatsappUrl={whatsappUrl} />
          </section>

          <section
            aria-labelledby="recent-title"
            className="relative py-5 sm:py-7 lg:py-9"
          >
            <Container>
              <TopographyWindow variant="recent" className="p-5 sm:p-8 lg:p-10">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                  <div>
                    <p className="eyebrow">Nuevas llegadas</p>
                    <h2
                      id="recent-title"
                      className="mt-4 font-display text-4xl font-normal tracking-[-0.03em] text-ivory sm:text-5xl"
                    >
                      Recién llegados
                    </h2>
                  </div>
                  <Link
                    href="/catalogo"
                    className="group inline-flex items-center gap-3 text-[0.58rem] font-semibold tracking-[0.24em] text-gold uppercase transition-colors hover:text-gold-soft"
                  >
                    Ver todo el catálogo
                    <span
                      aria-hidden
                      className="h-px w-8 origin-left bg-gold transition-transform duration-300 group-hover:scale-x-125"
                    />
                  </Link>
                </div>

                {recentProducts.length === 0 ? (
                  <div className="mt-8 border border-line bg-ink/60 p-6 sm:p-8">
                    <p className="max-w-2xl text-sm leading-relaxed text-muted">
                      Estamos preparando las próximas llegadas. Mientras tanto, explora el
                      catálogo completo o escríbenos para consultar disponibilidad.
                    </p>
                    <div className="mt-6">
                      <ButtonLink href="/catalogo" variant="outline">
                        Explorar el catálogo
                      </ButtonLink>
                    </div>
                  </div>
                ) : (
                  <div
                    data-testid="recent-products"
                    className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4"
                  >
                    {recentProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        action={
                          <AddToCartButton
                            productName={product.name}
                            variantId={product.defaultVariantId}
                            sizeMl={product.defaultVariantSizeMl}
                          />
                        }
                      />
                    ))}
                  </div>
                )}
              </TopographyWindow>
            </Container>
          </section>

          <section
            aria-labelledby="brands-title"
            className="relative py-5 sm:py-7 lg:py-9"
          >
            <Container>
              <TopographyWindow variant="brands" className="p-5 sm:p-8 lg:p-10">
                <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-7">
                    <p className="eyebrow">Casas seleccionadas</p>
                    <h2
                      id="brands-title"
                      className="mt-4 font-display text-4xl font-normal tracking-[-0.03em] text-ivory sm:text-5xl"
                    >
                      Explora por marca
                    </h2>
                  </div>
                  <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
                    <div className="inline-flex items-center gap-3 border border-line px-3 py-2">
                      <Image
                        src="/img/brand/sesgo-logo.jpg"
                        alt=""
                        width={28}
                        height={28}
                        className="size-7 object-cover"
                      />
                      <span className="text-[0.5rem] font-semibold tracking-[0.26em] text-gold uppercase">
                        Sello SESGO
                      </span>
                    </div>
                    <p className="max-w-md text-sm leading-relaxed text-muted lg:text-right">
                      Casas árabes y de diseñador reconocidas por su fijación, carácter y
                      composición. Elige una firma para conocer sus fragancias
                      disponibles.
                    </p>
                  </div>
                </div>

                {brandSummaries.length === 0 ? (
                  <div className="mt-8 border border-line bg-ink/60 p-6 sm:p-8">
                    <p className="max-w-2xl text-sm leading-relaxed text-muted">
                      Todavía no hay marcas con fragancias publicadas. Vuelve pronto o
                      escríbenos por WhatsApp para consultar disponibilidad.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {brandSummaries.map((brand) => {
                        const logoUrl = brand.logoUrl ?? getBrandLogoUrl(brand.slug);
                        return (
                          <Link
                            key={brand.slug}
                            href={`/catalogo?marca=${brand.slug}`}
                            data-testid="brand-card"
                            className="group relative flex min-h-[15rem] flex-col justify-between overflow-hidden border border-line bg-ink/60 p-6 transition-colors duration-300 hover:border-gold/50 hover:bg-surface focus-visible:border-gold/50 focus-visible:bg-surface sm:p-8"
                          >
                            <span
                              aria-hidden
                              className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                            />
                            <div>
                              <p className="text-[0.54rem] font-semibold tracking-[0.24em] text-gold uppercase">
                                {pluralize(
                                  brand.availableCount,
                                  "disponible",
                                  "disponibles",
                                )}
                              </p>
                              {logoUrl ? (
                                <div className="relative mt-6 h-16 w-full max-w-[12rem]">
                                  <Image
                                    src={logoUrl}
                                    alt={`Logo de ${brand.name}`}
                                    fill
                                    sizes="(min-width: 1024px) 16vw, (min-width: 640px) 28vw, 56vw"
                                    className="object-contain object-left transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none"
                                  />
                                </div>
                              ) : (
                                <h3 className="mt-6 font-display text-3xl font-normal tracking-[-0.02em] text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold sm:text-4xl">
                                  {brand.name}
                                </h3>
                              )}
                            </div>
                            <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
                              <span className="text-[0.58rem] font-semibold tracking-[0.24em] text-gold uppercase">
                                Explorar marca
                              </span>
                              <ArrowRightIcon className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1" />
                            </div>
                            <span
                              aria-hidden
                              className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                            />
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-8 flex flex-col items-center gap-3 text-center">
                      <ButtonLink href="/catalogo" variant="outline">
                        Explorar todas las marcas
                      </ButtonLink>
                      <p data-testid="brands-summary" className="text-xs text-muted">
                        {brandSummaryLabel}
                      </p>
                    </div>
                  </>
                )}
              </TopographyWindow>
            </Container>
          </section>

          <section
            aria-labelledby="manifesto-title"
            className="relative py-5 sm:py-7 lg:py-9"
          >
            <Container>
              <TopographyWindow
                variant="manifesto"
                className="px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
              >
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                  <div className="lg:col-span-3">
                    <p className="eyebrow">La selección</p>
                  </div>

                  <div className="lg:col-span-9">
                    <h2
                      id="manifesto-title"
                      className="max-w-5xl font-display text-[clamp(2rem,4.5vw,4.25rem)] leading-[1.02] font-normal tracking-[-0.03em] text-ivory"
                    >
                      No vendemos frascos.{" "}
                      <span className="text-gold italic">Traducimos intenciones</span> en
                      aroma.
                    </h2>
                    <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted">
                      Cada perfume de esta casa se elige por su carácter, no por su
                      etiqueta. Nos interesa cómo te hace sentir, cuánto dura y qué
                      historia cuenta cuando entras a una habitación.
                    </p>
                  </div>
                </div>
              </TopographyWindow>
            </Container>
          </section>

          <section
            aria-labelledby="advice-title"
            className="relative pt-5 pb-16 sm:pt-7 sm:pb-20 lg:pt-9 lg:pb-24"
          >
            <Container>
              <TopographyWindow
                variant="advice"
                className="px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
              >
                <div className="grid gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <p className="eyebrow">Asesoría</p>
                    <h2
                      id="advice-title"
                      className="mt-5 max-w-4xl font-display text-[clamp(2.4rem,5vw,5rem)] leading-[0.95] font-normal tracking-[-0.04em] text-ivory"
                    >
                      ¿No sabes por dónde empezar?
                    </h2>
                  </div>

                  <div className="flex flex-col justify-end lg:col-span-4">
                    <p className="max-w-sm text-sm leading-relaxed text-muted">
                      Cuéntanos qué te gusta, para qué ocasión lo buscas y cuánto quieres
                      invertir. Te respondemos personalmente.
                    </p>
                    <WhatsAppLink
                      href={whatsappUrl ?? "/contacto"}
                      label={whatsappUrl ? "Escribir por WhatsApp" : "Ir a contacto"}
                      external={Boolean(whatsappUrl)}
                      variant="primary"
                      className="mt-6 size-12"
                    />
                  </div>
                </div>
              </TopographyWindow>
            </Container>
          </section>
        </div>
      </div>
    </>
  );
}
