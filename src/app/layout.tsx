import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, DM_Sans } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { CategorySidebarMount } from "@/components/catalog/category-sidebar-mount";
import { CategorySidebarProvider } from "@/components/catalog/category-sidebar-provider";
import { WishlistDrawer } from "@/components/wishlist/wishlist-drawer";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { publicEnv } from "@/lib/env";
import { siteConfig } from "@/lib/site";

import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
  display: "swap",
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "SESGO PERFUM — Perfumería árabe y de diseñador",
    template: "%s · SESGO PERFUM",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "shopping",
  keywords: [
    "perfumes árabes",
    "perfumes de diseñador",
    "perfumería Venezuela",
    "fragancias de lujo",
    "SESGO PERFUM",
  ],
  openGraph: {
    type: "website",
    locale: "es_VE",
    siteName: siteConfig.name,
    title: "SESGO PERFUM — Perfumería árabe y de diseñador",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "SESGO PERFUM — Perfumería árabe y de diseñador",
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-VE"
      data-scroll-behavior="smooth"
      className={`${bodoni.variable} ${dmSans.variable}`}
    >
      <body className="min-h-dvh bg-ink font-sans text-ivory">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-gold focus:px-4 focus:py-3 focus:text-[0.65rem] focus:font-semibold focus:tracking-[0.2em] focus:text-ink focus:uppercase"
        >
          Saltar al contenido
        </a>
        <WishlistProvider>
          <CartProvider>
            <CategorySidebarProvider>
              <SiteHeader />
              <main id="contenido">{children}</main>
              <SiteFooter />
              <CartDrawer />
              <WishlistDrawer />
              <CategorySidebarMount />
            </CategorySidebarProvider>
          </CartProvider>
        </WishlistProvider>
        {publicEnv.NEXT_PUBLIC_UMAMI_WEBSITE_ID && publicEnv.NEXT_PUBLIC_UMAMI_SRC ? (
          <script
            defer
            src={publicEnv.NEXT_PUBLIC_UMAMI_SRC}
            data-website-id={publicEnv.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
          />
        ) : null}
      </body>
    </html>
  );
}
