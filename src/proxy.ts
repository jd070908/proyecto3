import { and, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/db/client";
import { products } from "@/db/schema";
import { siteConfig } from "@/lib/site";

function notFoundHtml(): string {
  const title = `Página no encontrada · ${siteConfig.name}`;
  return `<!doctype html>
<html lang="es-VE">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${title}</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #080808;
        color: #f4efe6;
        font-family: ui-sans-serif, system-ui, sans-serif;
      }
      main {
        max-width: 42rem;
        padding: 4rem 1.5rem;
        border-top: 1px solid rgb(198 161 91 / 0.22);
        border-bottom: 1px solid rgb(198 161 91 / 0.22);
      }
      p.eyebrow {
        margin: 0;
        color: #c6a15b;
        font-size: 0.65rem;
        font-weight: 600;
        letter-spacing: 0.28em;
        text-transform: uppercase;
      }
      h1 {
        margin: 1.5rem 0 0;
        font-family: Georgia, "Times New Roman", serif;
        font-size: clamp(2.5rem, 7vw, 5rem);
        font-weight: 300;
        line-height: 0.95;
        letter-spacing: -0.04em;
      }
      p.copy {
        margin: 1.5rem 0 0;
        color: #a49a8b;
        font-size: 0.95rem;
        line-height: 1.7;
      }
      a {
        display: inline-block;
        margin-top: 2.25rem;
        padding: 0.9rem 1.5rem;
        background: #c6a15b;
        color: #080808;
        font-size: 0.62rem;
        font-weight: 600;
        letter-spacing: 0.2em;
        text-decoration: none;
        text-transform: uppercase;
      }
      a:hover, a:focus-visible { background: #e2c68f; outline: 2px solid #c6a15b; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <main>
      <p class="eyebrow">Error 404</p>
      <h1>Esta página no está en el catálogo.</h1>
      <p class="copy">Puede que el enlace haya cambiado o que el producto ya no esté disponible. Vuelve al inicio para seguir explorando.</p>
      <a href="/">Volver al inicio</a>
    </main>
  </body>
</html>`;
}

/**
 * Con Cache Components, un `notFound()` dentro de un segmento que hace
 * streaming responde 200 con HTML de 404. El Proxy comprueba el slug publicado
 * antes del render para devolver un 404 HTTP real sin filtrar datos del
 * producto. Si la base falla, deja pasar el request para que la página muestre
 * su estado de error.
 */
export async function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const rawSlug = segments[1] ?? "";

  let slug = "";
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    slug = "";
  }

  let exists = false;
  if (slug) {
    try {
      const [product] = await db
        .select({ id: products.id })
        .from(products)
        .where(and(eq(products.slug, slug), eq(products.status, "published")))
        .limit(1);
      exists = Boolean(product);
    } catch {
      return NextResponse.next();
    }
  }

  if (exists) {
    return NextResponse.next();
  }

  return new NextResponse(notFoundHtml(), {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

export const config = {
  matcher: ["/perfumes/:slug"],
};
