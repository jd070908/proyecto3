# ADR-0001 — Stack de aplicación y servicios

- **Estado:** propuesto (pendiente Q-06)
- **Fecha:** 2026-12-13
- **Decisores:** desarrollador + IA

## Contexto

Tienda de perfumería con catálogo filtrable, admin separado, checkout por
WhatsApp, SEO importante y equipo de una sola persona. Se prioriza simplicidad
operativa, bajo costo, seguridad y escalabilidad moderada (hasta ~5.000
productos).

## Decisión

- **Next.js (App Router) + React + TypeScript strict** como monolito modular.
- **PostgreSQL en Neon + Drizzle ORM** para datos y migraciones.
- **Better Auth** para el panel admin (email + contraseña, sesiones en DB).
- **Tailwind CSS v4 + tokens propios + Radix primitives** (sin look de shadcn).
- **UploadThing + `next/image`** para imágenes.
- **Upstash Redis** para rate limiting.
- **Umami Cloud** para analítica sin cookies.
- **Sentry** para errores.
- **Vercel Pro** para hosting y previews.
- **Vitest + Testing Library + Playwright + axe + Lighthouse CI** para tests.
- **GitHub Actions** para CI.

## Consecuencias

**Positivas**

- Un solo deploy y un solo lenguaje (TypeScript).
- SEO y rendimiento con SSR/ISR.
- Postgres garantiza ACID y consultas relacionales.
- Ramas de Neon permiten tests de integración reales y efímeros.
- Servicios con free tier o costo bajo.

**Negativas**

- Dependencia de Vercel/Neon (mitigable: Next.js corre en cualquier Node y
  Postgres es estándar).
- Varias cuentas de servicios que administrar.
- Vercel Pro tiene costo mensual.

**Neutrales**

- Better Auth se adopta en F2; si la versión instalada no cubre 2FA, se evalúa
  Auth.js sin cambiar el resto.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| WordPress + WooCommerce | Mantenimiento, plugins y diseño genérico |
| Shopify | Checkout por WhatsApp y personalización visual; costo mensual |
| Firebase | Modelo relacional y ACID encajan mejor en Postgres |
| Supabase (todo en uno) | Válida, pero acopla DB/auth/storage; se prefiere modular |
| Astro + islas | Excelente para contenido, menos cómodo para admin |
| Microservicios | Complejidad injustificada para el volumen |

## Seguimiento

- [ ] Confirmar Q-06.
- [ ] Crear cuentas y proyectos (F1).
- [ ] Validar Better Auth y su esquema real (F2).
- [ ] Medir costos reales al mes 1.
