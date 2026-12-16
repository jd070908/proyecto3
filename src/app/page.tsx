import type { Metadata } from "next";
import Link from "next/link";

import { HeroShowcase } from "@/components/home/hero-showcase";
import { HeroTopography } from "@/components/home/hero-topography";
import { ProductCard } from "@/components/catalog/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  ArrowRightIcon,
  RouteIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import {
  getCachedBrandCatalogSummaries,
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
  const [recentProducts, brandSummaries] = await Promise.all([
    getCachedRecentCatalogProducts(4),
    getCachedBrandCatalogSummaries(),
  ]);

  const heroProducts = recentProducts.slice(0, 3);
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

      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden border-b border-line bg-ink"
      >
        <div
          aria-hidden
          data-testid="hero-backdrop"
          className="absolute inset-0 bg-[linear-gradient(108deg,#080808_0%,#080808_40%,#151310_60%,#443c31_82%,#d7cfc0_118%)]"
        />
        <div
          aria-hidden
          className="hero-topography-mask pointer-events-none absolute inset-y-0 right-0 w-full opacity-90 lg:w-[68%]"
        >
          <HeroTopography className="hero-topography-animate h-full w-full" />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_38%,rgba(244,239,230,0.16),transparent_48%)]"
        />

        <Container className="relative grid min-h-[calc(100svh-9rem)] items-center gap-14 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="eyebrow">Perfumería árabe y de diseñador · Venezuela</p>

            <h1
              id="hero-title"
              className="mt-8 font-display text-[clamp(3.6rem,10vw,8.5rem)] leading-[0.86] font-light tracking-[-0.045em] text-ivory"
            >
              El aroma
              <br />
              <span className="text-gold italic">es el mensaje.</span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Una selección curada de fragancias árabes y de diseñador. Notas, tamaños y
              precios claros para elegir con intención y concretar tu pedido por WhatsApp
              sin complicaciones.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/catalogo">Explorar el catálogo</ButtonLink>
              <ButtonLink
                href={whatsappUrl ?? "/contacto"}
                external={Boolean(whatsappUrl)}
                variant="outline"
              >
                Asesoría por WhatsApp
              </ButtonLink>
            </div>

            <ul
              aria-label="Sellos de confianza"
              className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-6 text-[0.6rem] font-semibold tracking-[0.18em] text-ivory uppercase"
            >
              <li className="flex items-center gap-2.5">
                <ShieldCheckIcon className="size-5 text-gold" />
                <span>100% originales</span>
              </li>
              <li className="flex items-center gap-2.5">
                <RouteIcon className="size-5 text-gold" />
                <span>Envíos a todo el país</span>
              </li>
            </ul>
          </div>

          <div className="relative lg:col-span-5">
            <HeroShowcase products={heroProducts} />
          </div>
        </Container>
      </section>

      <section
        aria-label="Buscar fragancias"
        className="border-b border-line bg-ivory text-ink"
      >
        <Container className="py-5 sm:py-6">
          <form
            action="/catalogo"
            method="get"
            role="search"
            aria-label="Buscar fragancias"
            className="mx-auto flex max-w-3xl border border-ink/25 bg-ivory transition-colors focus-within:border-ink"
          >
            <label htmlFor="home-search" className="sr-only">
              Buscar fragancias por nombre o marca
            </label>
            <input
              id="home-search"
              name="q"
              type="search"
              maxLength={80}
              placeholder="Busca tu fragancia por nombre o marca..."
              className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm text-ink outline-none placeholder:text-ink/55 sm:text-base"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="inline-flex w-14 shrink-0 items-center justify-center bg-ink text-ivory transition-colors hover:bg-gold hover:text-ink focus-visible:outline-ink"
            >
              <SearchIcon className="size-5" />
            </button>
          </form>
        </Container>
      </section>

      <section aria-labelledby="recent-title" className="border-b border-line">
        <Container className="py-16 lg:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Nuevas llegadas</p>
              <h2
                id="recent-title"
                className="mt-4 font-display text-4xl font-light tracking-[-0.03em] text-ivory sm:text-5xl"
              >
                Recién llegados
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-3 text-[0.58rem] font-semibold tracking-[0.24em] text-gold uppercase transition-colors hover:text-gold-soft"
            >
              Ver todo el catálogo
              <span aria-hidden className="h-px w-8 bg-gold" />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="mt-10 border border-line bg-surface/50 p-6 sm:p-8">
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
              className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4"
            >
              {recentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section aria-labelledby="brands-title" className="border-b border-line">
        <Container className="py-16 lg:py-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Casas seleccionadas</p>
              <h2
                id="brands-title"
                className="mt-4 font-display text-4xl font-light tracking-[-0.03em] text-ivory sm:text-5xl"
              >
                Explora por marca
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
              Casas árabes y de diseñador reconocidas por su fijación, carácter y
              composición. Elige una firma para conocer sus fragancias disponibles.
            </p>
          </div>

          {brandSummaries.length === 0 ? (
            <div className="mt-10 border border-line bg-surface/50 p-6 sm:p-8">
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                Todavía no hay marcas con fragancias publicadas. Vuelve pronto o
                escríbenos por WhatsApp para consultar disponibilidad.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {brandSummaries.map((brand) => (
                  <Link
                    key={brand.slug}
                    href={`/catalogo?marca=${brand.slug}`}
                    data-testid="brand-card"
                    className="group relative flex min-h-[13rem] flex-col justify-between overflow-hidden border border-line bg-surface/60 p-6 transition-colors duration-300 hover:border-gold/50 hover:bg-surface focus-visible:border-gold/50 focus-visible:bg-surface sm:p-8"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                    />
                    <div>
                      <p className="text-[0.54rem] font-semibold tracking-[0.24em] text-gold uppercase">
                        {pluralize(brand.availableCount, "disponible", "disponibles")}
                      </p>
                      <h3 className="mt-4 font-display text-3xl font-light tracking-[-0.02em] text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold sm:text-4xl">
                        {brand.name}
                      </h3>
                    </div>
                    <span className="mt-8 inline-flex items-center gap-3 text-[0.58rem] font-semibold tracking-[0.24em] text-gold uppercase">
                      Explorar marca
                      <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1" />
                    </span>
                  </Link>
                ))}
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
        </Container>
      </section>

      <section aria-labelledby="manifesto-title" className="border-b border-line">
        <Container className="grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-3">
            <p className="eyebrow">La selección</p>
          </div>

          <div className="lg:col-span-9">
            <h2
              id="manifesto-title"
              className="max-w-5xl font-display text-[clamp(2rem,4.5vw,4.25rem)] leading-[1.05] font-light tracking-[-0.03em] text-ivory"
            >
              No vendemos frascos.{" "}
              <span className="text-gold italic">Traducimos intenciones</span> en aroma.
            </h2>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted">
              Cada perfume de esta casa se elige por su carácter, no por su etiqueta. Nos
              interesa cómo te hace sentir, cuánto dura y qué historia cuenta cuando
              entras a una habitación.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="advice-title" className="bg-ivory text-ink">
        <Container className="grid gap-10 py-20 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-8">
            <p className="text-[0.58rem] font-semibold tracking-[0.32em] text-ink/60 uppercase">
              Asesoría
            </p>
            <h2
              id="advice-title"
              className="mt-5 max-w-4xl font-display text-[clamp(2.4rem,5vw,5rem)] leading-[0.95] font-light tracking-[-0.04em]"
            >
              ¿No sabes por dónde empezar?
            </h2>
          </div>

          <div className="flex flex-col justify-end lg:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-ink/70">
              Cuéntanos qué te gusta, para qué ocasión lo buscas y cuánto quieres
              invertir. Te respondemos personalmente.
            </p>
            <ButtonLink
              href={whatsappUrl ?? "/contacto"}
              external={Boolean(whatsappUrl)}
              className="mt-6 border-ink bg-ink text-ivory hover:border-gold hover:bg-gold hover:text-ink"
            >
              Escribir por WhatsApp
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
