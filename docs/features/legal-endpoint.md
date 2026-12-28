# Endpoint consolidado de términos y políticas (`/legal`)

- **Fecha:** 2026-12-28
- **Estado:** implementado en `feat/endpoint-legal`.
- **Requisitos:** [requisitos-endpoint-legal.md](../00-discovery/requisitos-endpoint-legal.md)
  (`LG-01..LG-05`).
- **Relacionados:** [f6-legal-faq-analytics.md](f6-legal-faq-analytics.md),
  [legal.ts](../../src/lib/legal.ts),
  [requerimientos-sesgo-perfum.md](../00-discovery/requerimientos-sesgo-perfum.md).

## Resultado observable

`/legal` publica en un solo endpoint indexable los términos y políticas de
servicio de SESGO PERFUM: privacidad, cookies, términos y condiciones, y
envíos/devoluciones. El contenido se reutiliza de `legalDocuments` (sin
duplicar textos), se organiza con índice de anclas y fechas de vigencia, y el
footer enlaza “Términos y políticas” → `/legal` manteniendo los cuatro enlaces
individuales existentes.

## Diseño implementado

| Área | Cambio |
| --- | --- |
| Ruta pública | `src/app/legal/page.tsx`: Server Component con metadata propia, `canonical="/legal"`, `robots index/follow` y Open Graph. |
| Contenido | `src/components/legal/legal-overview.tsx`: `h1` “Términos y políticas de servicio”, índice `nav[aria-label="Contenido legal"]` con anclas `#privacidad`, `#cookies`, `#terminos`, `#envios`, y los cuatro documentos completos con `h2` por documento y `h3` por sección; fecha máxima de actualización visible y caja de contacto por WhatsApp. |
| Navegación | `src/lib/navigation.ts`: `legalNav` suma `{"Términos y políticas", "/legal"}` al inicio; los enlaces antiguos permanecen para compatibilidad. |
| SEO | `src/app/sitemap.ts` incluye `/legal` con `lastModified` derivado de la fecha más reciente de los documentos legales, `changeFrequency: "yearly"` y prioridad 0.5. |
| Legales individuales | Se conservan `/legal/privacidad`, `/legal/cookies`, `/legal/terminos` y `/legal/envios` con su `LegalPage` y comportamiento existente. |
| UI | Se reutilizan tokens, `HeroTopography`, `WhatsAppLink` y tipografías existentes; sin JS cliente nuevo, sin cookies nuevas y sin assets de Stitch/Nano Banana (Q-30 diferida). |

## Pruebas y evidencia

- **E2E:** `e2e/legal.spec.ts` añade prueba de `/legal` (h1, cuatro h2, índice
  con anclas, métodos de pago, fechas, canonical y robots indexable) y amplía el
  test `@a11y` para analizar `/legal` con axe. `e2e/home.spec.ts` verifica el
  enlace del footer; `e2e/seo.spec.ts` verifica `/legal` en el sitemap;
  `e2e/design-quality.spec.ts` revisa `/legal` en 390 px.
- **Gates:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (101), `pnpm test:integration` (56), `pnpm build`,
  `CI=1 pnpm test:e2e` (69), `CI=1 pnpm test:a11y` (10),
  `CI=1 pnpm test:design` (11) y `pnpm audit --prod --audit-level=high`.

## Pendientes y límites

- Los textos siguen siendo informativos y sin datos fiscales/societarios por
  decisión Q-09/Q-23; una revisión legal profesional sigue recomendada antes de
  escalar el negocio.
- El contenido no inventa horarios, courier, costos ni datos de pago: se
  confirman por WhatsApp (Q-20/Q-22/Q-21).
- Las rutas individuales mantienen su `robots noindex` actual; solo el endpoint
  consolidado `/legal` queda indexable y en el sitemap.
