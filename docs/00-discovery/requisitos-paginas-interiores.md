# Requisitos — Páginas interiores y panel de administración

- **Fecha:** 2026-12-15
- **Estado:** aprobado dentro de la pasada de UI/UX; implementado en
  `feat/ui-pages-polish`.
- **Alcance:** FAQ pública, contacto, páginas legales, login de administración,
  layout/navegación admin y dashboard del panel.
- **Herramientas:** Google Stitch para referencias visuales. **No se usa Nano
  Banana** por instrucción explícita del desarrollador (2026-12-15); los
  recursos visuales son SVG/CSS propios y fotografías reales existentes.
- **Relacionados:** [plan funcional](plan-funcional.md),
  [requisitos home](requisitos-home-rediseno.md),
  [herramientas de UI](../metodologia/ui-design-tools.md),
  [testing](../metodologia/testing.md).

## Resultado observable

Las páginas interiores y el panel comparten la identidad editorial de la home
(negro/dorado/marfil, Fraunces + Manrope, grilla asimétrica, filetes finos,
topografía dorada sutil), son responsive en 390 px y 1440 px, mantienen los
textos y datos reales existentes y conservan accesibilidad, SEO y presupuesto de
JS.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| RP-01 | FAQ editorial | Layout de 2 columnas en desktop (intro/ayuda sticky + acordeón) y apilado en móvil; `<details>/<summary>` nativo; categoría, pregunta serif, signo + que rota al abrir, borde dorado y fondo tenue en abierto; JSON-LD `FAQPage` y CTA de WhatsApp intactos. |
| RP-02 | Contacto | Layout asimétrico con titular “Hablemos de aroma.”, CTA WhatsApp, microcopy de respuesta; bloques Cobertura/Horario/Pagos con filetes dorados y topografía sutil; no inventa horarios, dirección, teléfono ni datos fiscales. |
| RP-03 | Legales | Columna izquierda con título, intro, fecha, CTA de dudas y topografía sutil; columna derecha con secciones numeradas, títulos serif y párrafos legibles; los 4 documentos conservan su contenido y enlace de WhatsApp. |
| RP-04 | Admin login y panel | Login con topografía sutil y tarjeta con filete dorado; panel con header compacto, badge “Panel”, nav con estado activo subrayado, resumen de métricas en tira editorial, módulos con borde/acento dorado al hover/focus y nota de auditoría actualizada; sin cambios de permisos ni acciones. |
| RP-05 | Calidad y tests | `pnpm test:design` ampliado valida FAQ, contacto, legal y login en 390 px (sin overflow, Fraunces, fondo ink, sin sombras pesadas) y el dashboard admin (radios rectos, sin `box-shadow`); e2e/axe existentes siguen verdes. |

## No objetivos

- Cambiar la lógica de autenticación, roles, CRUD, FAQ o contenido legal.
- Agregar cuentas de clientes, nuevos endpoints o dependencias.
- Generar imágenes con IA (Nano Banana no se utiliza en esta iteración).
