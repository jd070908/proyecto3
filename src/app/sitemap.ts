import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db/client";
import { CATALOG_CACHE_TAG } from "@/lib/catalog/cache-tags";
import { listPublishedProductSitemapEntries } from "@/lib/catalog/queries";
import { legalDocuments } from "@/lib/legal";
import { siteConfig } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  const products = await listPublishedProductSitemapEntries(db);
  const staticLastModified = new Date(siteConfig.lastUpdated);
  const legalLastModified = new Date(
    Object.values(legalDocuments).reduce(
      (latest, document) => (document.updatedAt > latest ? document.updatedAt : latest),
      "",
    ),
  );

  return [
    {
      url: siteConfig.url,
      lastModified: staticLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/catalogo`,
      lastModified: staticLastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/marcas`,
      lastModified: staticLastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/legal`,
      lastModified: legalLastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    ...products.map((product) => ({
      url: `${siteConfig.url}/perfumes/${product.slug}`,
      lastModified: new Date(product.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
