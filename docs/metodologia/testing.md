# Sistema de testing — SESGO PERFUM

- **Objetivo:** cada feature tiene tests propios y evidencia verificable antes de
  integrarse. Nada se mergea “porque funciona en mi máquina”.
- **Herramientas:** Vitest, Testing Library, Playwright, axe-core, Lighthouse CI,
  gitleaks, `pnpm audit`.

---

## 1. Pirámide

| Nivel | Herramienta | Qué cubre | Velocidad |
| --- | --- | --- | --- |
| Unit | Vitest | Dominio puro: totales, filtros, slugs, mensajes, schemas | ms |
| Componente | Vitest + Testing Library | Formularios, cards, drawer, estados | segundos |
| Integración | Vitest + Postgres real | Repositorios, transacciones, constraints, auth | segundos |
| E2E | Playwright | Flujos completos en navegador | minutos |
| A11y | axe-core (E2E) | Violaciones WCAG en páginas clave | minutos |
| Performance | Lighthouse CI | LCP, CLS, INP, peso | minutos |
| Seguridad | gitleaks, audit, headers tests, ZAP | Secretos, deps, headers | minutos |

## 2. Matriz por feature

Cada fila debe quedar cubierta antes de cerrar el feature.

| Feature | Unit | Integración | E2E | A11y | Performance |
| --- | --- | --- | --- | --- | --- |
| Catálogo | serialización de filtros, paginación | query real con 50 productos | `/catalogo` carga y pagina | axe | Lighthouse |
| Filtros | combinación AND, limpiar | índices y query | marca/tipo/familia | teclado | — |
| Búsqueda | normalización de acentos | `pg_trgm` | buscar y limpiar | axe | — |
| Ficha | formato de precio, JSON-LD | producto publicado/borrador | abrir, ver notas, CTA | axe | LCP imagen |
| Carrito | reducer, totales, límites | validación server-side | agregar, editar, borrar, persistir | drawer accesible | — |
| WhatsApp | constructor de mensaje | — | href correcto y `target` | — | — |
| Admin auth | schema login | sesión, rol, rate limit | login/logout, redirect | formulario | — |
| CRUD perfumes | Zod | transacción + constraint + auditoría | crear/editar/eliminar | formulario | — |
| Marcas/familias | slug único | FK restrict | crear y filtrar | — | — |
| Imágenes | validación tipo/tamaño | upload + re-encode + alt | subir y ordenar | — | — |
| Publicar/archivar | transición válida | revalidación | aparece/desaparece | — | — |
| FAQ | orden | publicación | listar y editar | acordeón teclado | — |
| SEO | JSON-LD | sitemap/robots | metadata por página | — | — |
| Legal | — | — | páginas y links | axe | — |
| Contacto | validación | rate limit | envío/WhatsApp | formulario | — |

## 3. Unit tests

**Dominio puro (sin React, sin DB):**

- `cart`: agregar, sumar, restar, quitar, límite de stock, total, persistencia
  serializada, carrito vacío.
- `filters`: parseo y serialización de query params, combinación, valores
  inválidos, limpiar.
- `whatsapp`: mensaje con 0, 1 y N ítems; encoding; total; URL; número.
- `pricing`: centavos, formato de moneda, “desde”.
- `slug`: acentos, espacios, mayúsculas, colisiones.
- `schemas`: Zod de producto, marca, familia, FAQ, login.
- `jsonld`: estructura y campos obligatorios.

**Regla:** la lógica de negocio no vive en componentes; vive en módulos testables.

## 4. Tests de componente

- `ProductCard`: precio, estado sin stock, imagen, link.
- `FilterBar`: selección múltiple, limpiar, estado activo, teclado.
- `CartDrawer`: abrir/cerrar con teclado, foco atrapado, total, vacío.
- `ProductForm`: errores de validación, submit deshabilitado, conflicto 409.
- `FaqAccordion`: expandir/colapsar, `aria-expanded`.
- `EmptyState` / `ErrorState`: mensajes y acciones.

Se usa **Testing Library** con consultas por rol/texto, no por clases CSS.

## 5. Tests de integración (base de datos)

- Postgres real, no mocks. En CI: rama efímera de Neon por PR; en local:
  Postgres en Docker o rama dev.
- Cada test corre en transacción con rollback, o en schema limpio por suite.
- Factories con datos únicos (`faker` con seed fija para reproducibilidad).

**Casos obligatorios:**

- CHECK/UNIQUE/FK.
- Transacción: si falla la auditoría, rollback total.
- Publicar sin imagen/variante → error de dominio.
- Bloqueo optimista: dos updates concurrentes → 409.
- Decremento de stock atómico sin negativos.
- Borrado de marca con productos → restringido.
- Paginación sin duplicados al insertar en el medio.
- Búsqueda con acentos y mayúsculas.
- Rate limit de login (con Upstash mockeado o contenedor local).

## 6. E2E (Playwright)

Configuración:

- `baseURL` local o preview.
- `storageState` para admin autenticado.
- Sin llamadas reales a WhatsApp: se intercepta `wa.me` y se valida la URL.
- Sin llamadas reales a UploadThing en CI: adapter fake o storage local.
- Capturas y video solo en fallos.
- Navegadores: Chromium (obligatorio), Firefox y WebKit (smoke).

Flujos:

1. Home → catálogo → filtro por marca/tipo/familia → ficha.
2. Búsqueda con y sin resultados.
3. Producto sin stock.
4. Agregar al carrito → recargar → total correcto.
5. Checkout: valida precios, abre WhatsApp con mensaje correcto.
6. Admin: sin sesión → redirect; login inválido → error; login válido → dashboard.
7. Admin: crear producto → publicarlo → verlo en público.
8. Admin: editar precio/stock → ver cambio en ficha.
9. Admin: eliminar/archivar → desaparece del público y sitemap.
10. Admin: subir imagen, marcar principal, verla en card.
11. Admin: editar FAQ → ver en `/faq` y JSON-LD.
12. Legal: footer → privacidad/cookies/términos.
13. 404 de producto inexistente.
14. Móvil: menú, filtros en hoja, CTA WhatsApp fijo.

## 7. Accesibilidad

- axe en `/`, `/catalogo`, ficha, `/faq`, `/contacto`, legales, login y admin.
- Cero violaciones `critical` o `serious`.
- Revisión manual: teclado, foco visible, orden de tabulación, contraste,
  `prefers-reduced-motion`, zoom 200 %, lector de pantalla en flujo de compra.
- Formularios con `label`, `aria-describedby`, errores anunciados.

## 8. Performance

Presupuestos en Lighthouse CI (móvil, 4G simulada):

| Métrica | Presupuesto |
| --- | --- |
| LCP | < 2.5 s |
| CLS | < 0.1 |
| INP | < 200 ms |
| TBT | < 300 ms |
| JS inicial | < 180 KB gzip |
| Imágenes | AVIF/WebP, sizes correctos, sin layout shift |

Se prueba home, catálogo, ficha y FAQ. La ficha es la más exigente (imagen LCP).

## 9. Seguridad

- `gitleaks` en pre-commit y CI.
- `pnpm audit --prod` sin vulnerabilidades altas/críticas (o excepción documentada).
- Test de headers: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `frame-ancestors`.
- Test de acceso: rutas y server actions admin sin sesión → 401/403.
- Test de uploads: SVG rechazado, > 5 MB rechazado, MIME falso rechazado.
- Test de rate limit en login/contacto/checkout.
- Escaneo ZAP baseline contra staging antes del release (F7).

## 10. CI (GitHub Actions)

Pipeline por PR:

```
1. install (pnpm, cache)
2. lint + typecheck
3. unit + component
4. integración (Neon branch / Postgres service)
5. build
6. e2e (Playwright, preview o local)
7. a11y + Lighthouse
8. gitleaks + audit
9. reporte de cobertura
```

- Un job fallido bloquea el merge.
- Los artefactos (reporte, capturas, videos) se adjuntan al PR.
- Cobertura objetivo: **80 % en dominio**, **100 % en rutas críticas** (auth,
  checkout, mutaciones admin). La cobertura no reemplaza casos borde.

## 11. Datos de prueba

- Factories con `faker.seed(123)`.
- Seed reproducible para demo.
- Nunca datos reales de clientes en test.
- Staging: copia anonimizada (emails, teléfonos y direcciones reemplazados).

## 12. Tests manuales / UAT

Antes del release:

- [ ] Recorrido completo en móvil real (Android + iPhone).
- [ ] Recorrido en desktop (Chrome, Firefox, Safari).
- [ ] Admin crea, edita, publica, archiva y elimina.
- [ ] Imágenes pesadas y lentas.
- [ ] WhatsApp abre con el mensaje correcto en móvil y desktop.
- [ ] Legales y FAQ revisados por el negocio.
- [ ] Correo de contacto (si aplica) llega.
- [ ] Analítica registra sin cookies.
- [ ] Restauración de backup probada.

## 13. Política de tests flaky

- Un test flaky se marca, se investiga y se arregla en < 48 h.
- Prohibido `skip` permanente sin issue y fecha.
- Reintentos de Playwright: máximo 1 en CI, 0 en local.

## 14. Comandos

```bash
pnpm test            # unit + component
pnpm test:watch      # desarrollo
pnpm test:integration# DB real
pnpm test:e2e        # Playwright
pnpm test:a11y       # axe
pnpm test:ci         # pipeline completo
pnpm lint
pnpm typecheck
pnpm build
```

## 15. Evidencia

Cada PR adjunta:

- Salida de tests o link al run de CI.
- Captura/video del flujo nuevo.
- Lighthouse y axe cuando aplique.
- Migración y plan de rollback cuando aplique.
