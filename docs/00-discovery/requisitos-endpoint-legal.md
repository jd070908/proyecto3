# Requisitos — Endpoint público consolidado de términos y políticas (`/legal`)

- **Fecha:** 2026-12-28
- **Estado:** implementado en `feat/endpoint-legal`.
- **Alcance:** nueva ruta pública `/legal` que reúne en un solo endpoint los
  términos y políticas de servicio necesarios (privacidad, cookies, términos y
  condiciones, envíos y devoluciones), reutilizando el contenido legal vigente.
- **Relacionados:** [f6-legal-faq-analytics.md](../features/f6-legal-faq-analytics.md),
  [requerimientos-sesgo-perfum.md](requerimientos-sesgo-perfum.md) (RF-34),
  [legal.ts](../../src/lib/legal.ts).

## Resultado observable

Al abrir `/legal` el visitante ve un documento público indexable titulado
**“Términos y políticas de servicio”** con un índice de anclas y el contenido
completo de privacidad, cookies, términos y condiciones, y envíos/devoluciones.
El footer incorpora un enlace “Términos y políticas” a `/legal`; las rutas
individuales `/legal/privacidad`, `/legal/cookies`, `/legal/terminos` y
`/legal/envios` siguen disponibles y enlazadas. `/legal` aparece en el sitemap
y tiene canonical, Open Graph y metadata propios.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| LG-01 | Ruta pública `/legal` | Server Component en `src/app/legal/page.tsx` con `h1` “Términos y políticas de servicio”, descripción, índice de anclas (`#privacidad`, `#cookies`, `#terminos`, `#envios`) y fecha de actualización visible. |
| LG-02 | Contenido completo sin duplicar | Renderiza los cuatro documentos de `legalDocuments` con sus títulos, introducciones, fechas y secciones; los métodos de pago confirmados aparecen en términos; incluye enlace de contacto por WhatsApp con el número configurado. |
| LG-03 | Navegación y descubrimiento | El footer añade “Términos y políticas” → `/legal`; los enlaces legales individuales existentes se conservan. `/legal` se añade a `sitemap.xml` con prioridad 0.5. |
| LG-04 | SEO y accesibilidad | Metadata propia, `canonical="/legal"`, `robots index/follow`, Open Graph; jerarquía `h1 → h2` por documento → `h3` por sección; contraste AA, foco visible, enlace de salto y axe sin violaciones críticas/serias. |
| LG-05 | Pruebas y documentación | E2E funcional de `/legal` (contenido, anclas, canonical, robots, footer, sitemap), axe en `/legal`, diseño responsive en 390 px; documentación actualizada (feature, bitácora, testing, AGENTS). Sin cambios de base de datos ni dependencias. |

## No objetivos

- Sustituir o eliminar las rutas legales individuales existentes.
- Inventar datos fiscales, societarios, horarios o costos no confirmados
  (Q-09/Q-20/Q-22/Q-23 siguen vigentes).
- Añadir autenticación, formularios de aceptación ni cookies nuevas.
- Usar Stitch/Nano Banana: se reutiliza `LegalPage`/tokens existentes; no se
  requieren assets nuevos (Q-30 diferida).
