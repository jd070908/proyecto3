# Autocompletado de perfumes desde Fragrantica.es

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/admin-fragrantica-autocomplete-brand-logo`.
- **Requisitos:** [requisitos-autocompletado-fragrantica.md](../00-discovery/requisitos-autocompletado-fragrantica.md)
  (`AF-01..AF-07`).
- **ADR:** [ADR-0010](../adr/0010-autocompletado-fragrantica.md).

## Resultado observable

En `/admin/productos/nuevo` y `/admin/productos/[id]`, el administrador escribe
el nombre del perfume, elige la marca y pulsa **Investigar datos**. El servidor
consulta Fragrantica.es (búsqueda y ficha), extrae datos factuales y los aplica
en el formulario: nombre, familia mapeada, género, concentración si consta,
notas de salida/corazón/fondo y descripción; muestra un mensaje para revisar y
el enlace a la ficha fuente. Nada se guarda hasta enviar el formulario.

Ejemplo verificado en local con **Khamrah / Lattafa**:
`Oriental Especiada`, `unisex`, notas `Canela, Nuez moscada, Bergamota` /
`Dátiles, Praliné, Nardos, Mahonial` / `Vainilla, Haba tonka, Amberwood, Mirra,
Benjuí, Akigalawood`, descripción factual y enlace
`https://www.fragrantica.es/perfume/Lattafa-Perfumes/Khamrah-75805.html`.
También se probó **Club de Nuit Intense Man / Armaf** (`Amaderada Especiada`,
`masculino`, notas y descripción).

## Diseño implementado

| Área | Cambio |
| --- | --- |
| Módulo | `src/lib/admin/fragrantica.ts`: transporte controlado, extracción de configuración Algolia desde `/buscar/`, búsqueda en `fragrantica_perfumes`, selección de coincidencia por marca+nombre, parseo de ficha (`#perfume-description-content`/meta, `<pyramid-level-new>`), mapeo de familia (`matchFamilyId`). Sin escrituras a base. |
| Transporte | Solo URLs construidas sobre `https://www.fragrantica.es`; `fetch` con user-agent de navegador y fallback a `curl` del sistema (`execFile`, argumentos fijos, sin shell, timeout 18/20 s); detecta páginas de reto Cloudflare; app id/clave Algolia se leen del HTML en runtime y no se hardcodean. |
| Acción | `researchPerfumeAction` en `productos/actions.ts`: `requireAdminUser()`, Zod (`name` 2–120, `brandId` UUID), verifica marca existente, rate limit 15/min por actor+IP, devuelve parche de campos + fuente; errores claros de Fragrantica. |
| UI | `EntityForm` acepta `researchAction` opcional; bloque “Autocompletar con Fragrantica” con botón `Investigar datos`, estado deshabilitado mientras investiga, resultado `role="status"`/`role="alert"`, enlace a la ficha; aplica solo campos presentes con valor sin borrar los demás. |
| Familias | Coincidencia exacta por nombre/slug, luego reglas por palabras clave (amaderada, oriental, gourmand, floral, chipre, fresca); si no hay coincidencia no se cambia la familia y se sugiere la de Fragrantica en el mensaje. |
| Seguridad | Sin secretos nuevos; el slug de la ficha se valida con regex; no hay SSRF porque no se aceptan URLs del usuario; la acción no guarda ni publica; se mantiene la revisión manual. |
| Rendimiento | `ProductImage` ahora añade `fetchPriority="high"` cuando `preload` está activo (imagen LCP del hero y galería) para cumplir la auditoría de LCP de Lighthouse. |

## Pruebas y evidencia

- **Unitarios:** `src/lib/admin/fragrantica.test.ts` (5): parseo de
  descripción/familia/género/notas, detección de concentración, selección de
  hit correcto frente a homónimos, extracción de config Algolia/fallo y mapeo de
  familias. Total unitarios: 86.
- **Componente:** `src/components/admin/entity-form.test.tsx` (2): aplica
  campos devueltos por la acción, muestra fuente, valida nombre/marca antes de
  llamar y renderiza input file.
- **E2E:** `e2e/admin-crud.spec.ts` verifica el bloque de autocompletado, su
  texto y el aviso accesible al pulsar sin nombre/marca (sin red en CI). Total
  e2e: 66.
- **Verificación manual local (no CI):** flujo UI real con `Khamrah`/`Lattafa`
  y consulta real con `Club de Nuit Intense Man`/`Armaf`; resultados aplicados
  al formulario y enlace fuente.
- **Gates:** format, lint, typecheck, build, `pnpm test` (86),
  `pnpm test:integration` (54), `CI=1 pnpm test:e2e` (66), `CI=1 pnpm test:a11y`
  (9), `CI=1 pnpm test:design` (11), `pnpm test:lighthouse` (JS 178.4 / 176.1 /
  174.4 / 170.6 KB; performance 95/98/100/99; LCP 2819/2357/1463/927 ms; CLS 0)
  y `pnpm audit`.

## Límites conocidos y pendientes

- Depende del HTML/Algolia de Fragrantica.es; un cambio de maquetación requiere
  actualizar selectores y fixtures (cubierto por tests unitarios).
- Cloudflare bloqueó `fetch` de Node en local; el fallback `curl` funciona en
  Windows/local, pero queda **por verificar en Vercel/staging** la existencia de
  `curl` y el comportamiento desde IP de datacenter (Q-31). Si falla en
  producción, la carga manual sigue disponible y se debe definir proxy permitido
  o alternativa aprobada.
- El uso de Fragrantica.es como fuente está pedido por el desarrollador; se
  recomienda confirmar cumplimiento de sus términos para uso automatizado (Q-31).
- No se usa en CI una llamada real para evitar tests flaky por red/Cloudflare.
