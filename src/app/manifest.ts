import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    lang: "es-VE",
    icons: [
      {
        src: "/img/brand/sesgo-logo.jpg",
        sizes: "945x945",
        type: "image/jpeg",
        purpose: "any",
      },
    ],
  };
}
