# Feature F6 — Legal, FAQ pública, contacto, analítica y headers

- **Fase:** F6
- **Estado:** parcial — lo no bloqueado está implementado; legal definitivo y
  analítica configurada esperan datos del negocio.
- **Fecha:** 2026-12-14
- **Rama:** `feat/f6-faq-demo-catalogo`

## Resultado observable

La FAQ pública se alimenta de las preguntas publicadas en el panel, muestra un
acordeón accesible y JSON-LD `FAQPage`; el contacto usa el número de WhatsApp de
demostración y no inventa horarios; las imágenes de las fragancias demo están
en el catálogo; la analítica Umami se activa solo si está configurada; los
headers de seguridad básicos están presentes.

## Actor

Visitante y administrador.

## Criterios de aceptación

- **RF-29** — Un cambio en FAQ desde `/admin/faq` se refleja en `/faq` al
  publicar u ocultar (lectura en cada request detrás de `<Suspense>`, igual que
  el listado del catálogo).
- **RF-33** — `/faq` incluye JSON-LD `FAQPage` con las preguntas publicadas.
- **RF-35** — `/faq` muestra solo preguntas publicadas ordenadas y es navegable
  por teclado con `<details>/<summary>`.
- **RF-16/Q-20** — El número demo `04249732967` se usa como
  `584249732967` en los enlaces `wa.me`; el horario queda como
  `[POR CONFIRMAR]` y no se inventa.
- **RF-36** — Umami sin cookies queda preparado por variables públicas
  (`NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SRC`); sin website ID no
  carga ningún script.
- **Headers** — `nosniff`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`, `frame-ancestors 'none'`, sin `X-Powered-By`; HSTS solo
  en producción de Vercel.
- **Demo** — Las 5 fragancias de `IMG/` tienen imagen local, notas investigadas
  y datos en `docs/00-discovery/catalogo-demo.md`; precios/stock son de demo.

## No objetivos / bloqueos de esta fase

- **Q-09/Q-23/Q-27:** textos legales definitivos, datos fiscales, RIF,
  dirección, jurisdicción y SEO local.
- **Q-15:** tienda física / `LocalBusiness`.
- **Q-16:** confirmación de analítica sin banner; Umami queda condicional.
- **Q-22:** courier, costos y retiro.
- **Q-21:** métodos de pago y tasa USDT (se definirán más adelante; no se
  inventan ni se muestran en la UI/FAQ).
- **Q-20:** horario de atención pendiente; el número demo ya está configurado.
- **CSP completa con nonce** y Sentry real: pendientes de F6/F7; Sentry requiere
  DSN/cuenta.
- **F4.1:** subida real de imágenes a UploadThing; las demo son assets locales.

## Diseño de test

| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | `src/lib/catalog/jsonld.test.ts` | `FAQPage` válido |
| Integración | `src/lib/faq/faq.integration.test.ts` | Solo publicadas, orden por posición/fecha |
| E2E | `e2e/faq.spec.ts` | FAQ pública, acordeón, JSON-LD, contacto/número demo, sin horario inventado, axe |
| E2E | `e2e/admin-crud.spec.ts` | Editar/ocultar/publicar FAQ y ver el reflejo público |

## Evidencia

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (58)
- [x] `pnpm test:integration` (44)
- [x] `pnpm build`
- [x] `pnpm test:e2e` (32 en producción, `CI=1`)
