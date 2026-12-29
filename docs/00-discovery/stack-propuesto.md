# Stack y servicios propuestos — SESGO PERFUM

- **Estado:** aceptado (2026-12-13)
- **Fecha:** 2026-12-13
- **Mercado:** Venezuela · precios en USD · envíos nacionales
- **Objetivo:** máxima simplicidad operativa, buen rendimiento, SEO sólido y
  seguridad por defecto, sin caer en un stack genérico de plantilla.

---

## 1. Rol de la IA en el proyecto

| Rol | Responsabilidad |
| --- | --- |
| Tech lead | Definir arquitectura, modelo de datos, riesgos y fases |
| Full-stack | Implementar frontend, backend, base de datos y migraciones |
| QA | Escribir tests por feature, ejecutar CI, documentar evidencia |
| Documentación | Mantener `docs/`, ADRs, logs de errores y wiki |
| Seguridad | Revisar secretos, headers, auth, uploads y dependencias |

**Límites:** la IA no inventa datos del negocio, no elige diseño sin
confirmación, no hardcodea credenciales y no hace merge a `main` sin tests y
aprobación.

## 2. Lo que se necesita del desarrollador

1. País, moneda, datos fiscales y número de WhatsApp.
2. Logo (ya disponible en `IMG/`) y, si existen, manual de marca o referencias.
3. Fotos de producto y datos del catálogo inicial (o autorización para usar
   placeholders durante el desarrollo).
4. Cuentas de los servicios aprobados (GitHub, Vercel, Neon, UploadThing,
   Upstash, Umami, Sentry) o autorización para crear las gratuitas.
5. Dominio (o aprobación de uno provisional).
6. Respuestas a [preguntas-abiertas.md](preguntas-abiertas.md).
7. Contenido legal revisado (o aprobación del borrador generado).

## 3. Flujo del proyecto

```
F0 Descubrimiento ──► F1 Fundaciones ──► F2 Datos + Auth ──► F3 Admin CRUD
                                                                    │
                                                                    ▼
F7 Release ◄── F6 Legal/FAQ/Analytics ◄── F5 Carrito/WhatsApp ◄── F4 Catálogo público
   │                                                                │
   └── staging + UAT + merge a main                    F4.1 Uploads reales (pendiente)
```

Cada fase termina con: tests verdes, documentación actualizada, evidencia y PR
a `develop`. La promoción a `main` ocurre solo en F7.

## 4. Stack recomendado

| Capa | Elección | Por qué | Alternativa |
| --- | --- | --- | --- |
| Framework | **Next.js (App Router) + React + TypeScript strict** | SSR/ISR para SEO, Server Actions, un solo deploy | Astro + islas (más simple, menos ecosistema admin) |
| Estilos | **Tailwind CSS v4 + tokens CSS propios + primitivas accesibles propias** | Control total del diseño, accesibilidad sin look genérico; Radix se evaluará si un componente lo justifica | CSS Modules, Panda CSS |
| UI | Componentes propios; **no** shadcn por defecto | Evita la estética clonada | shadcn/ui personalizado |
| ORM | **Drizzle ORM + Drizzle Kit** | SQL-first, tipado, migraciones versionadas, poco runtime | Prisma (más pesado, buen DX) |
| Base de datos | **PostgreSQL en Neon** | ACID, ramas efímeras para tests, PITR, serverless | Supabase Postgres, RDS |
| Auth | **Better Auth** (email + contraseña, sesiones en DB, plugin admin) | Seguridad probada, 2FA, sin servicio externo | Auth.js v5, Clerk |
| Imágenes | **UploadThing** + `next/image` (F4.1; en F3/F4 placeholders y metadatos) | Subida directa, storage S3, pocas líneas | Cloudinary (transformaciones), R2 |
| Búsqueda | **Postgres `pg_trgm` + `unaccent`** | Sin servicio extra, suficiente hasta ~5k productos | Algolia, Meilisearch |
| Rate limit | **Upstash Redis** | Serverless, gratis para el volumen esperado | Redis propio |
| Email | **Resend** (opcional) | Contacto y alertas; WhatsApp sigue siendo el canal principal | Postmark |
| Analítica | **Umami Cloud** | Sin cookies, privacy-first, simple | Plausible |
| Errores | **Sentry** | Trazas y alertas | Highlight |
| Hosting | **Vercel Pro** | Integración nativa con Next.js, previews por PR | Railway, Fly.io, VPS |
| Región | **US East** (Vercel + Neon) | Menor latencia desde Venezuela | Región local (no disponible) |
| CI/CD | **GitHub Actions** | Estándar, gratis en repos públicos/privados pequeños | GitLab CI |
| Tests | **Vitest + Testing Library + Playwright + axe + Lighthouse CI** | Unitarias rápidas, E2E reales, a11y y performance | Jest + Cypress |

**Gestor de paquetes:** `pnpm` (corepack). **Node:** LTS ≥ 24.

### Por qué este stack y no otro

- **No WordPress/WooCommerce:** mantenimiento, plugins y seguridad no son el foco;
  se necesita control fino de diseño, SEO y modelo de datos.
- **No Shopify:** el checkout es por WhatsApp y el catálogo es curado; la
  personalización visual y el costo mensual no se justifican.
- **No Firebase:** el modelo relacional (marcas, familias, productos, imágenes)
  y las garantías ACID encajan mejor en Postgres.
- **No microservicios:** un monolito modular Next.js es más simple, más barato y
  suficiente para este volumen. Se puede separar luego sin reescribir el dominio.

## 5. Servicios: costo estimado y límites

| Servicio | Plan inicial | Costo aprox. | Límite relevante |
| --- | --- | --- | --- |
| Vercel | Pro (comercial) | USD 20/mes | ancho de banda y funciones |
| Neon | Free / Launch | USD 0–19/mes | almacenamiento y ramas |
| UploadThing | Free | USD 0 | ~2 GB |
| Upstash Redis | Free | USD 0 | 10k comandos/día |
| Umami Cloud | Free | USD 0 | ~10k eventos/mes |
| Sentry | Developer | USD 0 | 5k errores/mes |
| Resend | Free | USD 0 | 3k emails/mes |
| Dominio | — | USD 12–20/año | — |

> Los precios son referenciales (2026) y se confirman al crear las cuentas.

## 6. Variables de entorno

Todas se documentan en `.env.example` **sin valores reales**. `.env*` está
ignorado por git. La app valida el entorno con Zod al arrancar
(`src/lib/env.ts` y `src/lib/env.server.ts`); las variables exclusivas de
`pnpm db:seed` se validan dentro del script y no afectan el arranque.

| Variable | Ámbito | Uso |
| --- | --- | --- |
| `DATABASE_URL` | server | Conexión Postgres (Neon) |
| `BETTER_AUTH_SECRET` | server | Firma de sesiones (≥ 32 bytes aleatorios) |
| `BETTER_AUTH_URL` | server | URL base de auth |
| `APP_ENV` | server (opcional) | Entorno lógico de API: local/test/preview/staging/production; si falta se infiere de VERCEL_ENV/NODE_ENV |
| `NEXT_PUBLIC_SITE_URL` | client | Canonical, OG, sitemap |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | client | Número público en formato internacional |
| `NEXT_PUBLIC_CONTACT_EMAIL` | client | Correo público de contacto (contacto, footer y legales) |
| `UPLOADTHING_TOKEN` | server | Subida de imágenes |
| `UPSTASH_REDIS_REST_URL` | server | Rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | server | Rate limiting |
| `RESEND_API_KEY` | server | Emails transaccionales (opcional) |
| `CONTACT_EMAIL_TO` | server | Destino de contacto (opcional) |
| `SENTRY_DSN` | server/client | Monitoreo de errores |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | client | Analítica (opcional) |
| `SEED_ADMIN_EMAIL` | server (seed) | Admin inicial en local/test |
| `SEED_ADMIN_PASSWORD` | server (seed) | Contraseña inicial; nunca en prod |

**Reglas:**

- Nada de secretos con prefijo `NEXT_PUBLIC_` (se filtran al bundle).
- Las claves se generan con `openssl rand -base64 32` o el generador del
  proveedor y se guardan en el gestor de secretos del hosting.
- Rotación documentada en `docs/operaciones/runbook-secretos.md` (F6).
- `gitleaks` corre en pre-commit y CI.

## 7. Escalabilidad

- **Datos:** índices en `status`, `brand_id`, `family_id`, `type`, `price_cents`
  y GIN trigram con `immutable_search_text` para búsqueda sin acentos.
- **Paginación:** 12 por página en el catálogo público (`?pagina=`, F4); el
  cursor `(published_at, id)` queda como evolución para catálogos grandes.
- **Caché:** en F4 el listado y los filtros consultan la base en cada request
  detrás de `<Suspense>`; la ficha de producto y el sitemap usan `use cache` con
  etiqueta `catalog` y se invalidan con `updateTag` desde las Server Actions
  admin. Las imágenes se optimizan con `next/image` (locales) y las externas se
  sirven sin optimizar hasta configurar UploadThing y `remotePatterns`.
- **404 de producto:** `src/proxy.ts` verifica el slug publicado para devolver
  un 404 HTTP real antes del streaming de Cache Components.
- **Carrito:** `localStorage` solo con `{ variantId, quantity }`; el total y la
  disponibilidad se recalculan en `POST /api/cart/validate`, que arma la URL
  `wa.me` en el servidor. Rate limit con Upstash REST si está configurado o
  fallback en memoria; `GET /api/health` para monitoreo. Ver
  [api.md](../operaciones/api.md).
- **Lectura:** Neon escala vertical y con réplicas de lectura si hiciera falta.
- **Escritura:** las mutaciones admin son de baja frecuencia; transacciones
  cortas y bloqueo optimista evitan cuellos de botella.
- **Límites:** hasta ~5.000 productos y ~50k visitas/mes sin cambios de
  arquitectura. Por encima, se evalúa réplica de lectura y CDN de imágenes
  dedicado.

## 8. Seguridad por defecto

- Auth server-side en cada acción; nunca confiar en el cliente.
- Contraseñas Argon2id; sesiones revocables; 2FA opcional.
- Rate limit en login, contacto y validación de carrito.
- **Headers:** CSP completa con nonce, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`. En F5 ya se
  aplican `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`,
  `Permissions-Policy`, `frame-ancestors 'none'` y `poweredByHeader: false`; la
  CSP completa queda para F6.
- Uploads re-encodeados y sin SVG.
- Consultas parametrizadas (Drizzle); sin SQL concatenado.
- Sanitización de contenido enriquecido (si se habilita).
- Auditoría de mutaciones admin.
- Dependencias auditadas (`pnpm audit`, Dependabot/Renovate).
- Backups y PITR; prueba de restauración antes de producción.

## 9. Decisiones que faltan

- **Q-21 (resuelta 2026-12-15):** pagos con **Pago Móvil, Binance y Divisa**;
  datos y tasa aplicable se confirman por WhatsApp.
- **Q-22:** courier, cobertura y costo de envío (se confirman por WhatsApp).
- **Q-09/Q-23 (resueltas 2026-12-15):** datos legales/fiscales no requeridos
  por el negocio.
- **Q-20:** horario de atención (el número demo ya está configurado).

El resto del stack queda aprobado. Las decisiones de diseño y datos ya están
cerradas para F1/F2.
