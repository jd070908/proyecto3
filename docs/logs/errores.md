# Log de errores y patrones a evitar

> **Propósito:** que ningún error se repita. Cada entrada documenta el patrón,
> cómo se detectó, cómo se corrigió y la regla que lo previene. Se actualiza en
> el mismo PR que el fix.

## Formato

```markdown
### ERR-XXX — <título>
- Fecha: YYYY-MM-DD
- Fase: F0…F7
- Estado: abierto | corregido | vigente (anticipado)
- Patrón: <qué se hizo mal>
- Síntoma: <cómo se manifestó>
- Causa raíz: <por qué>
- Fix: <qué se cambió>
- Prevención: <regla, test o checklist>
```

---

## Errores anticipados (vigentes desde F0)

### ERR-001 — Secretos hardcodeados
- **Estado:** vigente (anticipado)
- **Patrón:** pegar API keys, contraseñas o `DATABASE_URL` en el código, el HTML
  o un commit.
- **Síntoma:** secreto visible en el bundle, el repo o los logs.
- **Causa raíz:** comodidad o desconocimiento de `NEXT_PUBLIC_*`.
- **Prevención:** `.env*` ignorado, `.env.example` sin valores, Zod valida el
  entorno, `gitleaks` en pre-commit/CI, nada sensible con prefijo `NEXT_PUBLIC_`.
- **Test:** `gitleaks` + revisión de bundle en CI.

### ERR-002 — Diseño genérico de plantilla
- **Estado:** vigente (anticipado)
- **Patrón:** usar shadcn/ui sin personalizar, gradientes violetas, hero con tres
  cards, iconos genéricos.
- **Síntoma:** la web no se distingue de cualquier SaaS.
- **Causa raíz:** partir de un kit en vez de la identidad de marca.
- **Prevención:** tokens propios, tipografía editorial, layout asimétrico,
  revisión de diseño contra el logo, lista de anti-patrones en requisitos §14.
- **Test:** revisión visual + checklist de diseño en el PR.

### ERR-003 — Sobreingeniería
- **Estado:** vigente (anticipado)
- **Patrón:** microservicios, capas abstractas innecesarias, estado global para
  todo, GraphQL para un CRUD simple.
- **Síntoma:** más código del necesario, difícil de leer y mantener.
- **Causa raíz:** optimizar para un futuro hipotético.
- **Prevención:** monolito modular, server actions, estado local, YAGNI;
  justificar cada dependencia nueva en el PR.

### ERR-004 — Suposiciones de negocio o diseño
- **Estado:** vigente (anticipado)
- **Patrón:** inventar país, moneda, envíos, tono visual o contenido de FAQ.
- **Síntoma:** retrabajo y funcionalidad incorrecta.
- **Causa raíz:** no preguntar.
- **Prevención:** toda ambigüedad va a `preguntas-abiertas.md`; no se avanza sin
  respuesta o aprobación explícita.

### ERR-005 — Mergear sin tests
- **Estado:** vigente (anticipado)
- **Patrón:** pasar a `main` “porque funciona localmente”.
- **Síntoma:** bugs en producción y regresiones.
- **Causa raíz:** presión de tiempo o ausencia de CI.
- **Prevención:** PR + CI obligatorio + staging + UAT; `main` protegida.

### ERR-006 — Trabajar en `main`
- **Estado:** vigente (anticipado)
- **Patrón:** commits directos en `main`.
- **Síntoma:** historial sucio, releases sin control.
- **Causa raíz:** atajo.
- **Prevención:** ramas por feature, protección de rama, checklist de release.

### ERR-007 — Base de datos sin integridad
- **Estado:** vigente (anticipado)
- **Patrón:** precios en `float`, stock negativo, slugs duplicados, borrados en
  cascada no intencionales.
- **Síntoma:** datos inconsistentes y bugs imposibles de reproducir.
- **Causa raíz:** validar solo en el cliente.
- **Prevención:** `CHECK`, `UNIQUE`, `FK`, transacciones, tests de constraints,
  bloqueo optimista.

### ERR-008 — Confiar en el total del cliente
- **Estado:** vigente (anticipado)
- **Patrón:** armar el mensaje de WhatsApp con precios que vienen del
  `localStorage`.
- **Síntoma:** total manipulado o desactualizado.
- **Causa raíz:** no revalidar en el servidor.
- **Prevención:** `POST /api/cart/validate` recalcula con precios de la DB y
  rechaza productos no publicados o sin stock.

### ERR-009 — SEO decorativo
- **Estado:** vigente (anticipado)
- **Patrón:** mismo title en todas las páginas, sin canonical, filtros
  indexables duplicados, imágenes sin `alt`.
- **Síntoma:** mal posicionamiento y contenido duplicado.
- **Causa raíz:** tratar SEO como un afterthought.
- **Prevención:** metadata por página, canonical, `noindex` en filtros, sitemap,
  JSON-LD, `alt` obligatorio, tests de SEO.

### ERR-010 — Legales ausentes o copiados
- **Estado:** vigente (anticipado)
- **Patrón:** publicar sin privacidad/cookies/términos o copiar textos de otra
  tienda.
- **Síntoma:** riesgo legal y pérdida de confianza.
- **Causa raíz:** no priorizar el contenido legal.
- **Prevención:** checklist legal en F6, revisión del negocio, datos fiscales
  reales, jurisdicción definida.

### ERR-011 — Acceso admin oculto pero no protegido
- **Estado:** vigente (anticipado)
- **Patrón:** esconder el link de admin y creer que eso es seguridad.
- **Síntoma:** cualquiera con la URL entra.
- **Causa raíz:** confundir oscuridad con autorización.
- **Prevención:** auth en cada acción/route, middleware de redirección, tests de
  401/403, rate limit.

### ERR-012 — Uploads inseguros
- **Estado:** vigente (anticipado)
- **Patrón:** aceptar cualquier archivo, confiar en la extensión o permitir SVG.
- **Síntoma:** XSS almacenado o archivos gigantes.
- **Causa raíz:** validar solo en el cliente.
- **Prevención:** whitelist MIME, límite de tamaño, re-encode, sin SVG, `alt`
  obligatorio, storage con nombres aleatorios.

---

## Errores reales

> Se agregan a medida que aparezcan. No se borra ninguno: se marca `corregido`.

| ID | Fecha | Fase | Título | Estado |
| --- | --- | --- | --- | --- |
| ERR-013 | 2026-12-13 | F1 | `new Date()` en prerender con cacheComponents | corregido |
| ERR-014 | 2026-12-13 | F1 | Ruta dinámica incompatible con `cacheComponents` | corregido |
| ERR-015 | 2026-12-13 | F1 | Peer dependency de ESLint 10 | corregido |
| ERR-016 | 2026-12-13 | F1 | Contraste y nombre accesible detectados por axe | corregido |

### ERR-013 — `new Date()` durante prerender
- **Fecha:** 2026-12-13
- **Fase:** F1
- **Estado:** corregido
- **Patrón:** usar `new Date()` o `Date.now()` para mostrar el año o `lastModified`
  dentro de un Server Component estático.
- **Síntoma:** el build falla con “Next.js encountered the unstable value
  `new Date()` while prerendering”.
- **Causa raíz:** Next.js 16 con `cacheComponents` no puede prerenderizar valores
  que cambian entre renders.
- **Fix:** mover `copyrightYear` y `lastUpdated` a `siteConfig` como constantes y
  consumirlos en footer y sitemap.
- **Prevención:** no leer reloj ni aleatoriedad en componentes prerenderizados;
  usar constantes de configuración o `"use cache"` explícito.

### ERR-014 — Ruta dinámica incompatible con `cacheComponents`
- **Fecha:** 2026-12-13
- **Fase:** F1
- **Estado:** corregido
- **Patrón:** `app/legal/[documento]/page.tsx` con `generateStaticParams` y
  `dynamicParams = false` bajo `cacheComponents`.
- **Síntoma:** error de build: “Route segment config `dynamicParams` is not
  compatible with `nextConfig.cacheComponents`”.
- **Causa raíz:** cacheComponents cambia las reglas de prerenderizado de rutas
  dinámicas.
- **Fix:** reemplazar la ruta dinámica por cuatro rutas estáticas que comparten un
  componente `LegalPage` y un mapa `legalDocuments`.
- **Prevención:** preferir rutas estáticas cuando el conjunto de páginas es
  pequeño y conocido; si hace falta una ruta dinámica, envolver el acceso a
  `params` en `<Suspense>`.

### ERR-015 — Peer dependency de ESLint
- **Fecha:** 2026-12-13
- **Fase:** F1
- **Estado:** corregido
- **Patrón:** instalar ESLint 10 con `eslint-config-next` 16.5.1.
- **Síntoma:** `pnpm peers check` reporta que los plugins de React, imports y
  jsx-a11y piden ESLint ≤ 9.
- **Causa raíz:** el ecosistema de plugins todavía no soporta ESLint 10.
- **Fix:** fijar `eslint@^9.39.5`.
- **Prevención:** revisar `pnpm peers check` después de cada actualización de
  tooling y fijar versiones compatibles.

### ERR-016 — Accesibilidad detectada por axe
- **Fecha:** 2026-12-13
- **Fase:** F1
- **Estado:** corregido
- **Patrón:** números decorativos con `text-gold/30` y logo con `aria-label`
  distinto de su texto visible.
- **Síntoma:** Playwright + axe marca `color-contrast` y
  `label-content-name-mismatch` como violaciones serias.
- **Causa raíz:** opacidad insuficiente y nombre accesible que no contiene el
  texto visible.
- **Fix:** subir el número a `text-gold/70` y quitar el `aria-label` del logo,
  dejando que su contenido defina el nombre accesible con un `sr-only` de inicio.
- **Prevención:** correr `pnpm test:a11y` en cada feature y no usar `aria-label`
  si el texto visible ya describe el enlace.

## Checklist antes de cada commit

- [ ] No hay secretos ni `.env` en el diff.
- [ ] No hay `console.log` con datos sensibles.
- [ ] Los tests nuevos cubren el caso borde.
- [ ] La documentación refleja el cambio.
- [ ] No se repite ninguno de los patrones de este log.
