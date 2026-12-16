import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { buildOrganizationJsonLd, toAbsoluteUrl } from "@/lib/catalog/jsonld";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    siteName: siteConfig.name,
    title: "SESGO PERFUM — Perfumería árabe y de diseñador",
    description: siteConfig.description,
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

const categories = [
  { index: "01", label: "Árabes" },
  { index: "02", label: "Diseñador" },
  { index: "03", label: "Familias olfativas" },
  { index: "04", label: "Asesoría personal" },
];

const paths = [
  {
    index: "01",
    title: "Árabe",
    description:
      "Oud, ámbar, resinas y especias. Fragancias intensas, envolventes y de larga duración para quienes buscan una firma distinta.",
    href: "/catalogo?tipo=arabe",
  },
  {
    index: "02",
    title: "Diseñador",
    description:
      "Casas reconocidas, clásicos contemporáneos y lanzamientos. Una selección con historia, proyección y carácter.",
    href: "/catalogo?tipo=disenador",
  },
];

const families = [
  {
    index: "01",
    name: "Amaderada",
    detail: "Sándalo, cedro, vetiver y oud.",
    href: "/catalogo?familia=amaderada",
  },
  {
    index: "02",
    name: "Oriental",
    detail: "Ámbar, incienso, vainilla y resinas.",
    href: "/catalogo?familia=oriental",
  },
  {
    index: "03",
    name: "Floral",
    detail: "Rosa, jazmín, azahar y tuberosa.",
    href: "/catalogo?familia=floral",
  },
  {
    index: "04",
    name: "Fresca",
    detail: "Cítricos, aromáticas y acuáticas.",
    href: "/catalogo?familia=fresca",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden border-b border-line"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(198,161,91,0.14),transparent_42%)]"
        />

        <Container className="relative grid min-h-[calc(100svh-7rem)] items-center gap-14 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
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

            <dl className="mt-16 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-6">
              {["Árabes", "Diseñador", "Nicho"].map((label, index) => (
                <div key={label}>
                  <dt className="text-[0.55rem] font-semibold tracking-[0.3em] text-gold uppercase">
                    0{index + 1}
                  </dt>
                  <dd className="mt-2 font-display text-lg text-ivory">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-[30rem] border border-line p-3 sm:p-5">
              <div className="relative h-full w-full border border-gold/25 p-3 sm:p-5">
                <div className="relative h-full w-full overflow-hidden bg-ink-soft">
                  <Image
                    src="/img/brand/sesgo-logo.jpg"
                    alt="Logo de SESGO PERFUM, perfumería árabe y de diseñador"
                    fill
                    preload
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <span
                aria-hidden
                className="absolute top-1/2 -left-3 hidden -translate-y-1/2 rotate-180 text-[0.5rem] tracking-[0.34em] text-gold uppercase [writing-mode:vertical-rl] lg:block"
              >
                SESGO — Perfumería / Est. 2026
              </span>

              <span
                aria-hidden
                className="absolute -top-2 -right-2 hidden size-12 border-t border-r border-gold/60 sm:block"
              />
              <span
                aria-hidden
                className="absolute -bottom-2 -left-2 hidden size-12 border-b border-l border-gold/60 sm:block"
              />
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="Qué encuentras en SESGO" className="border-b border-line">
        <Container className="grid grid-cols-2 divide-x divide-line md:grid-cols-4">
          {categories.map((category) => (
            <div key={category.index} className="px-4 py-7 sm:px-6">
              <span className="text-[0.52rem] tracking-[0.3em] text-gold uppercase">
                {category.index}
              </span>
              <p className="mt-2 text-[0.62rem] tracking-[0.2em] text-muted uppercase">
                {category.label}
              </p>
            </div>
          ))}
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

      <section aria-labelledby="paths-title" className="border-b border-line">
        <Container className="py-20 lg:py-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Dos caminos</p>
              <h2
                id="paths-title"
                className="mt-4 font-display text-4xl font-light tracking-[-0.03em] text-ivory sm:text-5xl"
              >
                Elige tu punto de partida
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              No hay una forma correcta de empezar. Hay una que se parece más a ti.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {paths.map((path) => (
              <Link
                key={path.index}
                href={path.href}
                className="group relative flex min-h-[22rem] flex-col justify-between overflow-hidden border border-line bg-surface/60 p-8 transition-colors duration-300 hover:border-gold/50 hover:bg-surface focus-visible:border-gold/50 focus-visible:bg-surface sm:p-10"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <span className="font-display text-5xl font-light text-gold/70">
                  {path.index}
                </span>

                <div>
                  <h3 className="font-display text-3xl font-light text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold">
                    {path.title}
                  </h3>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                    {path.description}
                  </p>
                  <span className="mt-8 inline-flex items-center gap-3 text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
                    Explorar
                    <span
                      aria-hidden
                      className="h-px w-8 bg-gold transition-all duration-300 group-hover:w-12 group-focus-visible:w-12"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="families-title" className="border-b border-line">
        <Container className="grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-4">
            <p className="eyebrow">Familias olfativas</p>
            <h2
              id="families-title"
              className="mt-4 font-display text-4xl font-light tracking-[-0.03em] text-ivory"
            >
              Un mapa para tu olfato
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
              Si no sabes qué buscar, empieza por la familia. Es la forma más rápida de
              acercarte a un aroma que te represente.
            </p>
          </div>

          <ol className="border-b border-line lg:col-span-8">
            {families.map((family) => (
              <li key={family.index}>
                <Link
                  href={family.href}
                  className="group flex items-baseline gap-5 border-t border-line py-6 sm:gap-8"
                >
                  <span className="text-[0.55rem] font-semibold tracking-[0.3em] text-gold uppercase">
                    {family.index}
                  </span>
                  <span className="font-display text-2xl font-light text-ivory transition-colors group-hover:text-gold group-focus-visible:text-gold sm:text-3xl">
                    {family.name}
                  </span>
                  <span className="ml-auto hidden text-right text-xs text-muted sm:block">
                    {family.detail}
                  </span>
                  <span
                    aria-hidden
                    className="text-gold transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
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
