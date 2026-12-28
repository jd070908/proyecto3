# Arquitectura — SESGO PERFUM

- **Propósito:** explicar cómo está organizada la aplicación y por qué.
- **Alcance:** código hasta F6 y hardening de seguridad/F7 parcial.
- **Dueño:** desarrollador + IA.
- **Fuentes:** [ADR-0001](../../adr/0001-stack.md),
  [ADR-0004](../../adr/0004-catalogo-publico-cache-busqueda.md),
  [ADR-0005](../../adr/0005-ajustes-arquitectura-f3-f4.md),
  [ADR-0006](../../adr/0006-api-entornos-y-validacion-carrito.md),
  [ADR-0007](../../adr/0007-endurecimiento-seguridad.md),
  [patrones](../../logs/patrones-diseno.md).

## Stack implementado

| Capa | Implementación |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router, Turbopack, `cacheComponents` + `partialPrefetching`) |
| UI | React 19.3.1, TypeScript strict, Tailwind CSS 4, componentes propios |
| Datos | PostgreSQL 16 local / Neon; Drizzle ORM + drizzle-kit |
| Auth | Better Auth 1.7 con `user`/`session`/`account`/`verification` |
| Tests | Vitest + Testing Library, Playwright + axe, Lighthouse CI (`pnpm test:lighthouse`) |
| Imágenes | `next/image`; demo locales en `public/img/`; UploadThing en F4.1 |
| CI | GitHub Actions (quality + audit, lighthouse, e2e, gitleaks) + Dependabot semanal |

## Estructura

```text
src/
├── app/
│   ├── layout.tsx, page.tsx, globals.css
│   ├── catalogo/              catálogo público + error boundary
│   ├── perfumes/[slug]/       ficha pública + error boundary
│   ├── admin/
│   │   ├── login/             acceso
│   │   └── (protected)/       layout guard, dashboard, marcas, familias, faq, productos
│   ├── sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx
│   ├── api/auth/[...all]/     handler de Better Auth
│   ├── contacto/, faq/, legal/*
│   └── not-found.tsx
├── components/
│   ├── admin/                 EntityForm, ActionForm, DeleteForm
│   ├── catalog/               card, filtros, paginación, galería, panel de variantes, estados
│   ├── seo/                   JsonLd
│   ├── layout/, brand/, legal/, ui/
├── db/
│   ├── client.ts              Drizzle + tipos Database/Transaction
│   ├── schema/                tablas por entidad
│   └── seed.ts                demo + owner (idempotente)
├── lib/
│   ├── admin/                 guard, access, schemas, errors, audit, brands, families, faqs, products, queries
│   ├── catalog/               filters, queries, cached, invalidate, jsonld, labels, types
│   ├── auth.ts, auth-client.ts, session.ts
│   ├── env.ts, env.server.ts, site.ts, money.ts, whatsapp.ts, legal.ts
├── proxy.ts                   404 HTTP real de /perfumes/:slug
└── test/                      setup Vitest
```

## Estructura F5

```text
src/
├── lib/cart/          storage (localStorage), schema Zod, validateCart (DB), types
├── lib/api/           app-environment, environment, rate-limit, response
├── components/cart/   CartProvider, CartButton, CartDrawer
├── app/api/cart/validate/route.ts   POST validación + rate limit
├── app/api/health/route.ts          GET salud dinámico
└── next.config.ts                   headers básicos + sin X-Powered-By
```

## Flujos principales

1. **Público:** request → Proxy (solo fichas) → layout/header → página →
   consultas (`catalog/queries` o cache `catalog/cached`) → componentes.
2. **Admin:** request → `requireAdminUser()` (layout y cada Server Action) →
   validación Zod → servicio de dominio con transacción y `audit_log` →
   `revalidatePath` del panel + `updateTag("catalog")` → redirect/estado.
3. **Publicación:** borrador con variante inicial e imagen placeholder →
   completar/editar → publicar si cumple invariantes → ficha y sitemap se
   invalidan por etiqueta.
4. **Build/CI:** `pnpm db:migrate` → `pnpm build` (consulta base para
   `generateStaticParams` y sitemap; no requiere seed) → `pnpm start` /
   `test:e2e`.

## Caché y renderizado

- `/catalogo`: shell estático con `<Suspense>`; listado, filtros y opciones se
  leen de la base en cada request (sin caché de datos).
- `/perfumes/[slug]`: página prerenderizada para slugs publicados al build;
  slugs nuevos se resuelven on-demand. La consulta de ficha está cacheada con
  `"use cache"`, `cacheLife("hours")` y `cacheTag("catalog")`; las mutaciones
  admin llaman a `updateTag("catalog")`.
- `/sitemap.xml`: `"use cache"` + tag `catalog`; solo productos publicados.
- `/admin/*`: layout y páginas usan `export const instant = false`; dependen de
  sesión/DB en cada request.
- **404 de producto:** con Cache Components el `notFound()` en streaming deja
  status 200; `src/proxy.ts` devuelve HTML 404 con status real antes del render.

## Variables de entorno

| Variable | Uso | Validación |
| --- | --- | --- |
| `DATABASE_URL` | App y migraciones | `env.server.ts` |
| `BETTER_AUTH_SECRET` | Better Auth (≥ 32) | `env.server.ts` |
| `BETTER_AUTH_URL` | Better Auth | `env.server.ts` |
| `NEXT_PUBLIC_SITE_URL` | canonical, sitemap, JSON-LD, WhatsApp | `env.ts` |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | enlaces `wa.me`; vacío degrada a `/contacto` | `env.ts` |
| `APP_ENV` | entorno lógico de API (`local/test/preview/staging/production`) | `env.server.ts` (opcional) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | rate limit compartido del carrito; si faltan usa memoria | `env.server.ts` (opcional) |
| `TEST_DATABASE_URL` | `pnpm test:integration` | setup de tests |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | solo `pnpm db:seed` | Zod en `seed.ts` (contraseña ≥ 10) |
| `AUTH_E2E_DISABLE_RATE_LIMIT` | solo Playwright webServer | no usar en producción |
| `UPLOADTHING_TOKEN`, `UPSTASH_*`, `RESEND_API_KEY`, `SENTRY_*`, `NEXT_PUBLIC_UMAMI_*` | fases posteriores | documentadas en `.env.example` |

## Decisiones clave

- Monolito modular sin microservicios (ADR-0001).
- Auth en DB con Better Auth; `role`/`isActive` no editables desde el cliente.
- Dinero en centavos USD; fechas UTC.
- Sin dependencias de formularios ni Radix mientras no sean necesarias
  (ADR-0005).
- **F5:** carrito, `/api/cart/validate`, `/api/health`, rate limit multi-entorno,
  headers de seguridad básicos.
- **F6:** FAQ pública desde DB con `FAQPage`, legales informativos, contacto y
  pagos, Umami condicional, headers/HSTS; CSP completa con nonce pendiente.
- **Seguridad (ADR-0007):** rate limit en health/cart/auth con Upstash o
  memoria acotada; cookies `HttpOnly`/`SameSite=Lax`/`Secure`; módulos
  `server-only` para DB, env, auth y sesión; validación estricta de URLs de
  imagen y body; headers COOP/CORP/CSP parcial.
- **F4.1:** UploadThing y hosts de imagen permitidos.

## Apéndice F5 — carrito y API

- `src/lib/cart/`: storage puro (IDs/cantidades), schema Zod y `validateCart`
  contra DB.
- `src/components/cart/`: `CartProvider` (estado global + validación),
  `CartButton` (contador) y `CartDrawer` (`<dialog>`, cantidades, rechazos,
  checkout).
- `src/lib/api/`: `app-environment`, `environment`, `rate-limit(-core)`,
  `rate-limit-rules`, `response` (contrato `apiOk`/`apiError`/`apiRateLimited`).
- `src/db/health.ts`: chequeo de conectividad modular (`checkDatabaseConnection`).
- `src/lib/catalog/queries.ts`: `isPublishedProductSlug` usado por el proxy.
- `src/app/api/cart/validate/route.ts`: POST validado + rate limit;
  `src/app/api/health/route.ts`: health dinámico + rate limit;
  `src/app/api/auth/[...all]/route.ts`: wrapper de rate limit sobre Better Auth.
- `next.config.ts`: headers de seguridad y `poweredByHeader: false`.
- Runbook: [api.md](../../operaciones/api.md) y
  [seguridad.md](../../operaciones/seguridad.md).
