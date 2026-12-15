import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductGallery } from "@/components/catalog/product-gallery";
import { ProductPurchasePanel } from "@/components/catalog/product-purchase-panel";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { getCachedCatalogProduct } from "@/lib/catalog/cached";
import {
  concentrationLabels,
  genderLabels,
  productTypeLabels,
} from "@/lib/catalog/labels";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  toAbsoluteUrl,
} from "@/lib/catalog/jsonld";
import { listPublishedProductSlugs } from "@/lib/catalog/queries";
import { siteConfig } from "@/lib/site";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await listPublishedProductSlugs(db);
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "__sin-productos-publicados__" }];
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCachedCatalogProduct(slug);

  if (!product) {
    return {
      title: "Perfume no encontrado",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const primaryImage =
    product.images.find((image) => image.isPrimary) ?? product.images[0];
  const description =
    product.description ??
    `${product.name} de ${product.brandName}. ${product.familyName}, ${productTypeLabels[product.type].toLowerCase()}. Precio en USD y disponibilidad en SESGO PERFUM.`;
  const canonical = `/perfumes/${product.slug}`;

  return {
    title: `${product.name} — ${product.brandName}`,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `${product.name} — ${product.brandName} · SESGO PERFUM`,
      description,
      url: canonical,
      type: "website",
      images: primaryImage
        ? [
            {
              url: primaryImage.url,
              alt: primaryImage.alt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${product.brandName} · SESGO PERFUM`,
      description,
      images: primaryImage ? [primaryImage.url] : undefined,
    },
  };
}

function NotesList({ title, notes }: { title: string; notes: string[] }) {
  if (notes.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-line pt-5">
      <h2 className="text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
        {title}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ivory/90">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}

async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getCachedCatalogProduct(slug);

  if (!product) {
    notFound();
  }

  const baseUrl = siteConfig.url;
  const productPath = `/perfumes/${product.slug}`;
  const productUrl = toAbsoluteUrl(productPath, baseUrl);

  const productJsonLd = buildProductJsonLd({
    name: product.name,
    description: product.description,
    url: productUrl,
    baseUrl,
    images: product.images,
    brandName: product.brandName,
    category: product.familyName,
    variants: product.variants.map((variant) => ({
      sizeMl: variant.sizeMl,
      priceCents: variant.priceCents,
      available: variant.available,
    })),
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Inicio", item: toAbsoluteUrl("/", baseUrl) },
    { name: "Catálogo", item: toAbsoluteUrl("/catalogo", baseUrl) },
    { name: product.name, item: productUrl },
  ]);

  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <section className="border-b border-line">
        <Container className="py-10 lg:py-16">
          <nav
            aria-label="Migas de pan"
            className="mb-8 flex flex-wrap items-center gap-2 text-[0.58rem] tracking-[0.22em] text-muted uppercase"
          >
            <Link href="/" className="transition-colors hover:text-gold">
              Inicio
            </Link>
            <span aria-hidden>/</span>
            <Link href="/catalogo" className="transition-colors hover:text-gold">
              Catálogo
            </Link>
            <span aria-hidden>/</span>
            <span className="text-ivory/80">{product.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <ProductGallery productName={product.name} images={product.images} />

            <div>
              <Link
                href={`/catalogo?marca=${product.brandSlug}`}
                className="text-[0.58rem] font-semibold tracking-[0.28em] text-gold uppercase transition-colors hover:text-gold-soft"
              >
                {product.brandName}
              </Link>
              <h1 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.92] font-light tracking-[-0.04em] text-ivory">
                {product.name}
              </h1>

              <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted">
                <div className="flex items-center gap-2">
                  <dt className="text-muted">Tipo</dt>
                  <dd className="text-ivory/90">{productTypeLabels[product.type]}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-muted">Familia</dt>
                  <dd>
                    <Link
                      href={`/catalogo?familia=${product.familySlug}`}
                      className="text-ivory/90 underline-offset-4 transition-colors hover:text-gold hover:underline"
                    >
                      {product.familyName}
                    </Link>
                  </dd>
                </div>
                {product.gender ? (
                  <div className="flex items-center gap-2">
                    <dt className="text-muted">Género</dt>
                    <dd className="text-ivory/90">{genderLabels[product.gender]}</dd>
                  </div>
                ) : null}
                {product.concentration ? (
                  <div className="flex items-center gap-2">
                    <dt className="text-muted">Concentración</dt>
                    <dd className="text-ivory/90">
                      {concentrationLabels[product.concentration]}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {product.description ? (
                <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  {product.description}
                </p>
              ) : null}

              <div className="mt-8 space-y-5">
                <NotesList title="Notas de salida" notes={product.notesTop} />
                <NotesList title="Notas de corazón" notes={product.notesHeart} />
                <NotesList title="Notas de fondo" notes={product.notesBase} />
              </div>

              <div className="mt-8">
                <ProductPurchasePanel variants={product.variants} />
              </div>

              <p className="mt-4 text-xs text-muted">
                ¿Quieres ver más opciones?{" "}
                <Link
                  href="/catalogo"
                  className="text-gold underline underline-offset-4 hover:text-gold-soft"
                >
                  Volver al catálogo
                </Link>
                .
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div role="status" aria-live="polite" className="border-b border-line">
          <span className="sr-only">Cargando producto…</span>
          <div
            aria-hidden
            className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2"
          >
            <div className="aspect-[4/5] border border-line bg-surface" />
            <div className="space-y-6">
              <div className="h-3 w-24 bg-line" />
              <div className="h-14 w-4/5 bg-line" />
              <div className="h-4 w-full bg-line" />
              <div className="h-4 w-2/3 bg-line" />
            </div>
          </div>
        </div>
      }
    >
      <ProductDetail params={params} />
    </Suspense>
  );
}
