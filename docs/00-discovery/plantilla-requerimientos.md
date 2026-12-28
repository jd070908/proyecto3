# Plantilla de requerimientos — `<NOMBRE DEL PROYECTO>`

> **Instrucciones de uso**
> 1. Copiar este archivo a `docs/00-discovery/requerimientos-<slug>.md`.
> 2. Completar cada sección. Lo que no se sepa se marca `[POR CONFIRMAR]` y se
>    registra como pregunta en `preguntas-abiertas.md`.
> 3. No avanzar a código hasta que las secciones 1–9 estén aprobadas por el
>    desarrollador.
> 4. Cada requisito debe tener ID, criterio de aceptación y test asociado.
> 5. Eliminar los ejemplos entre `<>` al usar la plantilla.

---

## 1. Resumen ejecutivo

- **Nombre:** `<nombre>`
- **Descripción en una frase:** `<qué hace y para quién>`
- **Problema que resuelve:** `<dolor actual>`
- **Propuesta de valor:** `<por qué elegir esto>`
- **Estado:** `descubrimiento | diseño | desarrollo | staging | producción`
- **Responsable:** `<desarrollador / cliente>`
- **Fecha de inicio:** `YYYY-MM-DD`

## 2. Objetivos y métricas

| ID | Objetivo | Métrica | Meta |
| --- | --- | --- | --- |
| OBJ-01 | `<objetivo>` | `<métrica>` | `<valor>` |

**No objetivos (fuera de alcance):**

- `<lo que explícitamente no se hará en esta versión>`

## 3. Alcance

### 3.1 Incluido

- `<módulo / feature>`

### 3.2 Excluido (por ahora)

- `<feature futuro>`

### 3.3 Supuestos

- `<supuesto verificable>`

## 4. Actores y roles

| Actor | Descripción | Permisos |
| --- | --- | --- |
| Visitante | `<...>` | `<...>` |
| Administrador | `<...>` | `<...>` |
| Sistema | `<cron, webhooks, etc.>` | `<...>` |

## 5. Historias de usuario

Formato: **Como** `<actor>` **quiero** `<acción>` **para** `<beneficio>`.

| ID | Historia | Prioridad |
| --- | --- | --- |
| HU-01 | `<...>` | `Must / Should / Could` |

## 6. Requisitos funcionales

| ID | Requisito | Prioridad | Criterio de aceptación | Test |
| --- | --- | --- | --- | --- |
| RF-01 | `<...>` | Must | `Dado <contexto>, cuando <acción>, entonces <resultado>` | `<test-id>` |

## 7. Requisitos no funcionales

| ID | Categoría | Requisito | Verificación |
| --- | --- | --- | --- |
| RNF-01 | Rendimiento | LCP < 2.5 s en 4G | Lighthouse CI |
| RNF-02 | Accesibilidad | WCAG 2.2 AA | axe + revisión manual |
| RNF-03 | SEO | Metadata, sitemap, JSON-LD | Rich Results Test |
| RNF-04 | Seguridad | Sin secretos en repo, headers, rate limit | gitleaks + tests |
| RNF-05 | Privacidad | Política publicada y consentimiento | Revisión legal |
| RNF-06 | Mantenibilidad | TypeScript strict, lint sin errores | CI |

## 8. Modelo de datos

- **Motor:** `<PostgreSQL / SQLite / otro>`
- **ORM / migraciones:** `<...>`

### Entidades

| Entidad | Campos clave | Relaciones | Invariantes |
| --- | --- | --- | --- |
| `<tabla>` | `<campos>` | `<1:N>` | `<reglas>` |

### Reglas ACID y concurrencia

- Transacciones para `<operaciones multi-tabla>`.
- Restricciones `UNIQUE`, `CHECK` y `FOREIGN KEY` para `<...>`.
- Bloqueo optimista con `version` en `<tabla>`.
- Aislamiento: `<READ COMMITTED / SERIALIZABLE>` y justificación.
- Estrategia de migraciones: `<expand/contract>`.

## 9. Flujos principales

Para cada flujo: pasos, estados, errores y recuperación.

1. `<flujo>`: `<pasos>`
2. `<flujo>`: `<pasos>`

## 10. Stack y servicios

| Capa | Tecnología | Justificación | Alternativa descartada |
| --- | --- | --- | --- |
| Frontend | `<...>` | `<...>` | `<...>` |
| Backend | `<...>` | `<...>` | `<...>` |
| Base de datos | `<...>` | `<...>` | `<...>` |
| Auth | `<...>` | `<...>` | `<...>` |
| Imágenes | `<...>` | `<...>` | `<...>` |
| Hosting | `<...>` | `<...>` | `<...>` |

## 11. Seguridad y secretos

- Variables de entorno documentadas en `.env.example`.
- Validación de entorno al arranque (`Zod`).
- Hashing de contraseñas: `<algoritmo y parámetros>`.
- Sesiones: `<cookie flags>`.
- Rate limiting: `<endpoints y límites>`.
- Cabeceras: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`.
- Validación de uploads: `<tipos, tamaño, re-encode>`.
- Auditoría de acciones administrativas.
- Rotación de secretos: `<procedimiento>`.

## 12. SEO y contenido

- Idioma y mercado: `<...>`
- URLs: `<patrón>`
- Metadata por página, canonical, Open Graph.
- `sitemap.xml`, `robots.txt`.
- JSON-LD: `<Product, Offer, BreadcrumbList, FAQPage, Organization...>`.
- Reglas de indexación de filtros: `<...>`.
- Contenido único por producto/marca/familia.

## 13. Legal y privacidad

- [ ] Política de privacidad
- [ ] Política de cookies
- [ ] Términos y condiciones
- [ ] Política de envíos y devoluciones
- [ ] Datos fiscales del negocio
- [ ] Jurisdicción y ley aplicable
- [ ] Consentimiento de analítica
- [ ] Derechos del consumidor (según país)

## 14. Diseño

- **Dirección:** `<editorial, minimal, oscuro, etc.>`
- **Paleta:** `<hex>`
- **Tipografías:** `<display / body>`
- **Referencias:** `<links o imágenes>`
- **Anti-patrones prohibidos:** `<ej. gradientes genéricos, cards clonadas>`
- **Componentes clave:** `<...>`
- **Motion:** `<...>` respetando `prefers-reduced-motion`.

## 15. FAQ

| ID | Pregunta | Respuesta | Categoría |
| --- | --- | --- | --- |
| FAQ-01 | `<...>` | `<...>` | `<...>` |

## 16. Testing por feature

| Feature | Unit | Integración | E2E | A11y | Evidencia |
| --- | --- | --- | --- | --- | --- |
| `<feature>` | `<...>` | `<...>` | `<...>` | `<...>` | `<...>` |

## 17. Entornos y despliegue

| Entorno | URL | Base de datos | Datos |
| --- | --- | --- | --- |
| Local | `localhost` | `<...>` | Seed |
| Preview | `<...>` | Rama efímera | Seed |
| Staging | `<...>` | Staging | Copia anonimizada |
| Producción | `<...>` | Producción | Real |

## 18. Ramas y release

- `main` protegida; solo merges de release.
- `develop` integración.
- `feat/<id>-<slug>` por feature.
- PR obligatorio, CI verde, revisión y evidencia de tests.
- Migraciones compatibles hacia atrás (expand/contract).

## 19. Riesgos

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| R-01 | `<...>` | Alta/Media/Baja | Alto/Medio/Bajo | `<...>` |

## 20. Fases

| Fase | Entregable | Criterio de salida |
| --- | --- | --- |
| F0 | Descubrimiento y requisitos | Documento aprobado |
| F1 | Fundaciones | App base, CI, tokens, tests |
| F2 | Datos y auth | Migraciones, seed, login admin |
| F3 | Admin CRUD | CRUD testeado |
| F4 | Catálogo público | Filtros, detalle, SEO |
| F5 | Carrito + WhatsApp | Checkout validado |
| F6 | Legal, FAQ, analytics | Páginas publicadas |
| F7 | QA y release | Staging aprobado, merge a `main` |

## 21. Preguntas abiertas

| ID | Pregunta | Dueño | Estado |
| --- | --- | --- | --- |
| Q-01 | `<...>` | Desarrollador | Abierta |

## 22. Aprobación

| Rol | Nombre | Fecha | Firma |
| --- | --- | --- | --- |
| Desarrollador | `<...>` | `YYYY-MM-DD` | `<...>` |
| Cliente | `<...>` | `YYYY-MM-DD` | `<...>` |
