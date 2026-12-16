# UI — Pulido editorial de páginas interiores y panel admin

- **Fecha:** 2026-12-15
- **Estado:** implementado y verificado en `feat/ui-pages-polish`.
- **Requisitos:** [requisitos-paginas-interiores.md](../00-discovery/requisitos-paginas-interiores.md)
  (`RP-01` a `RP-05`).
- **Diseño de referencia:** proyecto Stitch
  `SESGO-PERFUM-Pages-Polish` (`projects/17678089877499417452`); detalle y
  rúbrica en [ui-design-tools.md](../metodologia/ui-design-tools.md).

## Cambios

| Pantalla | Archivos | Cambio |
| --- | --- | --- |
| FAQ pública | `src/app/faq/page.tsx` | Grid editorial 4/7 columnas, intro sticky con topografía sutil, bloque “¿Otra duda?” y CTA, acordeón con borde/fondo dorado en abierto y transición del signo +; se conservan `<details>`, JSON-LD `FAQPage`, carga en Suspense y estados vacío/carga. |
| Contacto | `src/app/contacto/page.tsx` | Composición asimétrica 7/4, titular grande, CTA principal, filete y microcopy; bloques Cobertura/Horario/Pagos con filetes dorados, topografía de fondo y datos reales sin inventar. |
| Legales | `src/components/legal/legal-page.tsx` | Columna lateral con título, intro, fecha y caja de dudas con topografía; secciones numeradas (`01`, `02`…) con títulos serif y párrafos a ancho legible. |
| Login admin | `src/app/admin/login/page.tsx` | Topografía sutil de fondo, filete dorado superior en tarjeta y conservación de formulario/validaciones. |
| Layout/nav admin | `src/app/admin/(protected)/layout.tsx`, `admin-nav.tsx` | Header compacto con badge “Panel”, separación móvil/desktop y subrayado dorado para el enlace activo. |
| Dashboard admin | `src/app/admin/(protected)/page.tsx` | Tira de métricas con números serif, módulos con borde/acento dorado, métricas y “Gestionar →” al pie, nota de auditoría actualizada (sin texto obsoleto de F3/F4). |
| Tests de diseño | `e2e/design-quality.spec.ts` | Nuevos tests para FAQ/contacto/legal/login en móvil (identidad, Fraunces, fondo ink, sin overflow, sin sombras pesadas) y dashboard admin (radios rectos, sin sombras, módulos visibles). |

Sin cambios de lógica de negocio, auth, CRUD, endpoints, esquema ni
dependencias. Nano Banana no se utilizó por instrucción del desarrollador
(2026-12-15); Stitch se usó para las 4 pantallas de referencia.

## Evidencia

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (66),
  `pnpm test:integration` (51), `pnpm build`.
- `CI=1 pnpm test:e2e` (58), `CI=1 pnpm test:a11y` (9),
  `pnpm test:design` (8).
- `pnpm test:lighthouse` (4 URLs; JS 173.6 / 179.2 / 177.5 / 173.6 KB;
  performance 100/99/100/100; LCP 0.93–2.24 s; CLS 0).
- `pnpm audit --prod --audit-level=high` sin vulnerabilidades conocidas.
- Capturas locales revisadas para FAQ, contacto y legal en desktop 1440 px;
  diseño responsive validado en 390 px por `test:design`.

## Pendientes

- UAT visual final en dispositivo móvil real con el desarrollador.
- Q-30/Nano Banana diferido por instrucción; si se retoma, requiere facturación
  paid tier.
- Resto del plan: RF-39/Q-04, F4.1, Q-20/Q-22, métricas admin opcionales,
  staging/ZAP/release.
