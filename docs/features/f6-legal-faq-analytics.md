# Feature F6 — Legal, FAQ pública, contacto, analítica y headers

- **Fase:** F6
- **Estado:** funcional completada — quedan configuraciones no bloqueantes
  (Umami/Sentry reales, CSP con nonce, horario Q-20, courier Q-22 y tienda
  Q-15).
- **Fecha:** 2026-12-15
- **Ramas:** `feat/f6-faq-demo-catalogo`, `feat/f6-pagos-legales`

## Resultado observable

La FAQ pública se alimenta de las preguntas publicadas en el panel, muestra un
acordeón accesible y JSON-LD `FAQPage`; el contacto usa el número de WhatsApp
`584227804040` y el correo `sesgostore@gmail.com`, no inventa horarios y muestra
los métodos de pago confirmados;
las páginas legales publican información vigente sin datos fiscales; las
imágenes de las fragancias demo están en el catálogo; la analítica Umami se
activa solo si está configurada; los headers de seguridad básicos están
presentes.

## Actor

Visitante y administrador.

## Criterios de aceptación

- **RF-29** — Un cambio en FAQ desde `/admin/faq` se refleja en `/faq` al
  publicar u ocultar (lectura en cada request detrás de `<Suspense>`, igual que
  el listado del catálogo).
- **RF-33** — `/faq` incluye JSON-LD `FAQPage` con las preguntas publicadas.
- **RF-35** — `/faq` muestra solo preguntas publicadas ordenadas y es navegable
  por teclado con `<details>/<summary>`.
- **RF-16/Q-20** — El número de contacto `04227804040` se usa como
  `584227804040` en los enlaces `wa.me` y `sesgostore@gmail.com` se muestra en
  contacto, footer y legales (`NEXT_PUBLIC_CONTACT_EMAIL`); el horario queda como
  `[POR CONFIRMAR]` y no se inventa.
- **RF-34/Q-09/Q-23** — Privacidad, cookies, términos y envíos/devoluciones
  publican contenido informativo sin identidad fiscal ni datos societarios
  (no requeridos por el desarrollador); incluyen enlaces de contacto por
  WhatsApp y correo.
- **Q-21** — Los métodos de pago confirmados (**Pago Móvil, Binance y Divisa**)
  se muestran en `/contacto`, en el carrito y en términos; la FAQ se actualiza
  en el seed. Los datos para pagar y la tasa aplicable se confirman por
  WhatsApp; no se publican credenciales ni una tasa fija.
- **RF-36** — Umami sin cookies queda preparado por variables públicas
  (`NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SRC`); sin website ID no
  carga ningún script.
- **Headers** — `nosniff`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`, `frame-ancestors 'none'`, sin `X-Powered-By`; HSTS solo
  en producción de Vercel.
- **Demo** — Las 5 fragancias de `IMG/` tienen imagen local, notas investigadas
  y datos en `docs/00-discovery/catalogo-demo.md`; precios/stock son de demo.

## Decisiones de negocio registradas (2026-12-15)

- **Q-21:** pagos disponibles: Pago Móvil, Binance y Divisa. Sin cuentas,
  credenciales ni tasa fija publicadas; se comparten por WhatsApp.
- **Q-09/Q-23/Q-27:** el negocio indicó que los datos legales/fiscales no hacen
  falta. Los legales no incluyen RIF, razón social, dirección ni jurisdicción
  fiscal, y no se agrega `LocalBusiness`.
- **Q-20:** horario de atención sigue pendiente; la UI no lo inventa.

## No objetivos / pendientes no bloqueantes

- **Q-15:** tienda física / `LocalBusiness`.
- **Q-16:** confirmación de analítica sin banner; Umami queda condicional hasta
  cargar `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
- **Q-22:** courier, costos y retiro; los legales indican que se confirman por
  WhatsApp.
- **Revisión legal profesional:** recomendada antes de escalar; los textos son
  informativos y reflejan el funcionamiento actual del sitio.
- **CSP completa con nonce** y Sentry real: pendientes de F6/F7; Sentry requiere
  DSN/cuenta.
- **F4.1:** subida real de imágenes a UploadThing; las demo son assets locales.

## Diseño de test

| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | `src/lib/catalog/jsonld.test.ts` | `FAQPage` válido |
| Integración | `src/lib/faq/faq.integration.test.ts` | Solo publicadas, orden por posición/fecha |
| E2E | `e2e/faq.spec.ts` | FAQ pública, acordeón, JSON-LD, contacto con número/correo, pagos, sin horario inventado, axe |
| E2E | `e2e/legal.spec.ts` | Políticas publicadas sin “documento en preparación”, métodos de pago, enlace WhatsApp y axe |
| E2E | `e2e/cart.spec.ts` | Nota de métodos de pago en el carrito |
| E2E | `e2e/admin-crud.spec.ts` | Editar/ocultar/publicar FAQ y ver el reflejo público |

## Evidencia

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (62)
- [x] `pnpm test:integration` (49)
- [x] `pnpm build`
- [x] `pnpm test:e2e` (42 en producción, `CI=1`; incluye `e2e/security.spec.ts`)
