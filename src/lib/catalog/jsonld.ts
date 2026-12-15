type JsonLdObject = Record<string, unknown>;

export function toAbsoluteUrl(value: string, baseUrl: string): string {
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const normalizedBase = baseUrl.replace(/\/$/, "");
  const normalizedPath = value.startsWith("/") ? value : `/${value}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function formatPrice(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function buildOrganizationJsonLd(input: {
  name: string;
  url: string;
  logoUrl: string;
  description: string;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    logo: input.logoUrl,
    description: input.description,
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; item: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

export function buildFaqPageJsonLd(
  faqs: { question: string; answer: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export type ProductJsonLdInput = {
  name: string;
  description: string | null;
  url: string;
  baseUrl: string;
  images: { url: string; alt: string }[];
  brandName: string;
  category: string;
  variants: { sizeMl: number; priceCents: number; available: boolean }[];
};

export function buildProductJsonLd(input: ProductJsonLdInput): JsonLdObject {
  const offers = input.variants.map((variant) => ({
    "@type": "Offer",
    name: `${input.name} ${variant.sizeMl} ml`,
    url: input.url,
    priceCurrency: "USD",
    price: formatPrice(variant.priceCents),
    availability: variant.available
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
  }));

  const jsonLd: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    url: input.url,
    image: input.images.map((image) => toAbsoluteUrl(image.url, input.baseUrl)),
    brand: {
      "@type": "Brand",
      name: input.brandName,
    },
    category: input.category,
    offers,
  };

  if (input.description) {
    jsonLd.description = input.description;
  }

  return jsonLd;
}
