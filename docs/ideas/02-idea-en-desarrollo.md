# Idea en desarrollo — bitácora

- **Etapa:** 2 de 3 — mientras se construye
- **Actualizado:** 2026-12-13
- **Fase actual:** F1 — Fundaciones

> Este archivo se actualiza en cada PR. Registra qué se hizo, qué se decidió,
> qué se bloqueó y qué sigue. No reemplaza a los requisitos ni a los ADRs.

---

## Estado por fase

| Fase | Estado | Notas |
| --- | --- | --- |
| F0 Descubrimiento | ✅ Completada | Requisitos aprobados; preguntas bloqueantes respondidas |
| F1 Fundaciones | ✅ Completada | Next.js 16, tokens, layout, env, tests y CI |
| F2 Datos + Auth | ⚪ Pendiente | Lista para arrancar al cerrar F1 |
| F3 Admin CRUD | ⚪ Pendiente | Usa placeholders de imagen |
| F4 Catálogo | ⚪ Pendiente | Fotos reales se incorporan acá |
| F5 Carrito + WhatsApp | ⚪ Pendiente | Falta número y métodos de pago (Q-20/Q-21) |
| F6 Legal/SEO/Analytics | ⚪ Pendiente | Falta datos fiscales (Q-09/Q-23) |
| F7 QA + Release | ⚪ Pendiente | Depende de todo |

## Bitácora

### 2026-12-13 — F0: arranque

**Hecho**

- Repositorio Git inicializado con `main` vacía y rama `docs/00-discovery`.
- Logo recibido en `IMG/` (negro + dorado, serif).
- Plantilla de requerimientos creada.
- Requisitos de SESGO PERFUM v0.1.
- Stack, modelo de datos, ODD, branching, testing y entornos documentados.
- Logs de errores y patrones creados.
- Preguntas abiertas priorizadas.

**Decisiones**

- Monolito modular Next.js, no microservicios.
- Postgres + Drizzle, no Firebase.
- Checkout por WhatsApp con validación server-side de precios.
- Admin en `/admin`, sin enlace público.
- Documentación en tres etapas de idea.

**Cerrado**

- Q-01 a Q-08 respondidas: ODD, Venezuela/USD, variantes, multiusuario futuro,
  placeholders, stack aprobado, FAQ por borrador y diseño del logo.

**Siguiente**

1. Crear `develop` y mergear la documentación.
2. Crear `feat/f1-foundation` y arrancar F1.

---

### 2026-12-13 — F0 cerrada, F1 habilitada

**Respuestas del desarrollador**

| Pregunta | Decisión |
| --- | --- |
| ODD | Outcome-Driven Development |
| Mercado | Venezuela, precios en USD |
| Variantes | Todos los productos con ≥ 1 variante; se soportan varias |
| Admins | Multiusuario futuro; hoy una persona; roles + 2FA opcional |
| Imágenes | Placeholders y luego fotos reales |
| Stack | Aprobado completo |
| FAQ | Borrador de la IA, edición del desarrollador |
| Diseño | Seguir el logo (negro/dorado editorial) |

**Impacto**

- Requisitos v0.2 y modelo de datos con `product_variants`.
- Moneda USD y legales orientados a Venezuela.
- Sin bloqueos para F1/F2; quedan Q-09 a Q-28 para fases posteriores.

**Siguiente**

1. Implementar fundaciones (F1).
2. Configurar CI y tests base.
3. Pasar a F2 con esquema y auth.

---

### 2026-12-13 — F1: fundaciones listas

**Hecho**

- Next.js 16.5.1 + React 19.3.1 + TypeScript + Tailwind 4 sobre `feat/f1-foundation`.
- Sistema de diseño: tokens negro/dorado, Fraunces + Manrope, `Container`,
  `Button`, `Logo`, header y footer editoriales.
- Home, holding de catálogo, FAQ, contacto y cuatro páginas legales estáticas.
- Metadata, Open Graph, `robots.txt`, sitemap, manifest e icono.
- Utilidades probadas: `formatUsd`, `formatSizeMl`, `buildWhatsAppUrl`,
  `buildCartMessage`, normalización de teléfono y validación de entorno con Zod.
- Tests: Vitest + Testing Library (11 tests), Playwright + axe (home y catálogo),
  Prettier, ESLint 9 y workflow de CI con gitleaks.

**Decisiones**

- Fechas de contenido fijas en `siteConfig` (`copyrightYear`, `lastUpdated`)
  para que el build prerenderice sin valores inestables.
- Legales como rutas estáticas (`/legal/privacidad`, `/legal/cookies`,
  `/legal/terminos`, `/legal/envios`) en vez de una ruta dinámica: simplifica
  cacheComponents y el SEO.
- ESLint 9 en lugar de 10 por compatibilidad con `eslint-config-next`.

**Errores corregidos**

- ERR-013: `new Date()` durante prerender.
- ERR-014: ruta dinámica incompatible con `cacheComponents`.
- ERR-015: conflicto de peer dependency de ESLint.
- ERR-016: contraste y nombre accesible del logo detectados por axe.

**Siguiente**

1. Mergear F1 a `develop` previa revisión del PR.
2. F2: esquema Drizzle, migraciones, Better Auth y seed inicial.
3. Cerrar Q-20 (WhatsApp) antes de F5.

---

## Registro de cambios de alcance

| Fecha | Cambio | Motivo | Impacto |
| --- | --- | --- | --- |
| 2026-12-13 | v0.1 inicial | Puesta en marcha | Ninguno |

## Enlaces

- [Requisitos](../00-discovery/requerimientos-sesgo-perfum.md)
- [Preguntas](../00-discovery/preguntas-abiertas.md)
- [ADRs](../adr/README.md)
- [Errores](../logs/errores.md)
