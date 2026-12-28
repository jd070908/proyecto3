import type { Concentration, Gender, ProductType } from "@/db/schema";

export type CatalogImage = {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
};

export type CatalogProductCard = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  brandSlug: string;
  familyName: string;
  familySlug: string;
  type: ProductType;
  priceFromCents: number | null;
  variantCount: number;
  inStock: boolean;
  defaultVariantId: string | null;
  defaultVariantSizeMl: number | null;
  primaryImage: {
    url: string;
    alt: string;
  };
};

export type CatalogProductVariant = {
  id: string;
  sizeMl: number;
  priceCents: number;
  available: boolean;
};

export type CatalogProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  brandName: string;
  brandSlug: string;
  familyName: string;
  familySlug: string;
  type: ProductType;
  gender: Gender | null;
  concentration: Concentration | null;
  notesTop: string[];
  notesHeart: string[];
  notesBase: string[];
  variants: CatalogProductVariant[];
  images: CatalogImage[];
};

export type CatalogFilterOption = {
  name: string;
  slug: string;
};

export type CatalogPriceRange = {
  minCents: number | null;
  maxCents: number | null;
};

export type BrandCatalogSummary = {
  name: string;
  slug: string;
  availableCount: number;
  productCount: number;
  logoUrl: string | null;
};

export type CatalogPage = {
  items: CatalogProductCard[];
  total: number;
  page: number;
  pageCount: number;
};
