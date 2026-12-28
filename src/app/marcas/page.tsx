import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { TopographyWindow } from "@/components/home/topography-window";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getBrandLogoUrl } from "@/lib/catalog/brand-logos";
import { getCachedBrandCatalogSummaries } from "@/lib/catalog/cached";

const pageDescription =
  "Conoce las casas árabes y de diseñador de SESGO PERFUM. Explora cada marca y descubre cuántos perfumes reúne en el catálogo.";

export const metadata: Metadata = {
  title: "Marcas de perfumes",
  description: pageDescription,
  alternates: {
    canonical: "/marcas",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Marcas de perfumes — SESGO PERFUM",
    description: pageDescription,
    url: "/marcas",
    type: "website",
  },
};

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default async function BrandsPage() {
  const summaries = await getCachedBrandCatalogSummaries();
  const brands = [...summaries].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const totalPerfumes = brands.reduce((total, brand) => total + brand.productCount, 0);
  const summaryLabel = `${pluralize(brands.length, "marca", "marcas")} · ${pluralize(
    totalPerfumes,
    "perfume",
    "perfumes",
  )}`;

  return (
    <section className="relative overflow-hidden">
      <Container className="py-14 lg:py-20">
        <Link
          href="/"
          prefetch={false}
          className="inline-flex items-center gap-3 text-[0.58rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          <ArrowRightIcon className="size-3.5 rotate-180" />
          Volver al inicio
        </Link>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow">Casas seleccionadas</p>
            <h1 className="mt-6 font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] font-light tracking-[-0.04em] text-ivory">
              Marcas <span className="text-gold italic">seleccionadas</span>.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
              Casas árabes y de diseñador reconocidas por su fijación, carácter y
              composición. Elige una marca para ver sus fragancias en el catálogo.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <p
              data-testid="brands-page-summary"
              className="text-[0.58rem] font-semibold tracking-[0.24em] text-gold uppercase lg:text-right"
            >
              {summaryLabel}
            </p>
          </div>
        </div>

        <TopographyWindow variant="brands" className="mt-10 p-5 sm:p-8 lg:p-10">
          {brands.length === 0 ? (
            <div className="border border-line bg-ink/60 p-6 sm:p-8">
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                Todavía no hay marcas con fragancias publicadas. Vuelve pronto o explora
                el catálogo para conocer las próximas llegadas.
              </p>
              <div className="mt-6">
                <ButtonLink href="/catalogo" variant="outline">
                  Explorar el catálogo
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {brands.map((brand) => {
                const logoUrl = brand.logoUrl ?? getBrandLogoUrl(brand.slug);
                const perfumeCountLabel = pluralize(
                  brand.productCount,
                  "perfume",
                  "perfumes",
                );

                return (
                  <Link
                    key={brand.slug}
                    href={`/catalogo?marca=${brand.slug}`}
                    data-testid="brand-directory-card"
                    className="group relative flex min-h-[17rem] flex-col justify-between overflow-hidden border border-line bg-ink/60 p-6 transition-colors duration-300 hover:border-gold/50 hover:bg-surface focus-visible:border-gold/50 focus-visible:bg-surface sm:p-8"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                    />
                    <div>
                      {logoUrl ? (
                        <>
                          <h2 className="text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
                            {brand.name}
                          </h2>
                          <div
                            data-testid="brand-isotipo"
                            className="relative mt-8 h-24 w-full max-w-[14rem]"
                          >
                            <Image
                              src={logoUrl}
                              alt=""
                              fill
                              sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 640px) 40vw, 80vw"
                              className="object-contain object-left transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none"
                            />
                          </div>
                        </>
                      ) : (
                        <h2 className="font-display text-3xl font-normal tracking-[-0.02em] text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold sm:text-4xl">
                          {brand.name}
                        </h2>
                      )}
                    </div>

                    <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-4">
                      <span
                        data-testid="brand-directory-count"
                        className="text-[0.55rem] font-medium tracking-[0.24em] text-muted/90 uppercase"
                      >
                        {perfumeCountLabel}
                      </span>
                      <ArrowRightIcon className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none" />
                    </div>
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                    />
                  </Link>
                );
              })}
            </div>
          )}
        </TopographyWindow>
      </Container>
    </section>
  );
}
