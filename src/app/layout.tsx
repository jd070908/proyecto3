import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Script from "next/script";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { CategorySidebar } from "@/components/catalog/category-sidebar";
import { CategorySidebarProvider } from "@/components/catalog/category-sidebar-provider";
import { WishlistDrawer } from "@/components/wishlist/wishlist-drawer";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { publicEnv } from "@/lib/env";
import { siteConfig } from "@/lib/site";

import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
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
      className={`${fraunces.variable} ${manrope.variable}`}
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
              <CategorySidebar />
            </CategorySidebarProvider>
          </CartProvider>
        </WishlistProvider>
        {publicEnv.NEXT_PUBLIC_UMAMI_WEBSITE_ID && publicEnv.NEXT_PUBLIC_UMAMI_SRC ? (
          <Script
            defer
            src={publicEnv.NEXT_PUBLIC_UMAMI_SRC}
            data-website-id={publicEnv.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
