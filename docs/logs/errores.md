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
| ERR-017 | 2026-12-13 | F2 | Variables opcionales vacías rechazadas por Zod | corregido |
| ERR-018 | 2026-12-13 | F2 | CLI y deriva del esquema de Better Auth | corregido |
| ERR-019 | 2026-12-13 | F2 | Datos sin cachear en `/admin` con `cacheComponents` | corregido |
| ERR-020 | 2026-12-13 | F2 | Origen `127.0.0.1` vs `localhost` en auth | corregido |
| ERR-021 | 2026-12-13 | F2 | `format:check` fallaba por CRLF en Windows | corregido |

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

### ERR-017 — Variables opcionales vacías rechazadas por Zod
- **Fecha:** 2026-12-13
- **Fase:** F2
- **Estado:** corregido
- **Patrón:** declarar `SEED_ADMIN_EMAIL: z.email().optional()` y dejar la
  variable como `SEED_ADMIN_EMAIL=""` en `.env.local`.
- **Síntoma:** `better-auth generate` y `pnpm db:seed` fallaban con “Invalid
  email address” y “Too small” aunque el seed es opcional.
- **Causa raíz:** `z.email().optional()` acepta `undefined`, pero no una cadena
  vacía; `dotenv` entrega `""` para variables presentes sin valor.
- **Fix:** normalizar con `z.preprocess` para convertir `""` en `undefined`
  antes de validar.
- **Prevención:** todo secreto opcional debe pasar por el mismo `emptyToUndefined`;
  `.env.example` deja esas variables vacías a propósito.

### ERR-018 — CLI y deriva del esquema de Better Auth
- **Fecha:** 2026-12-13
- **Fase:** F2
- **Estado:** corregido
- **Patrón:** generar el esquema con `@better-auth/cli` 1.4.21 (desactualizado
  frente a `better-auth` 1.7.30) y usar el alias `@/` en módulos que el CLI
  carga con `jiti`.
- **Síntoma:** `Command "better-auth" not found`, luego
  `Cannot find module '@/lib/env.server'` y un enum `admin_role` generado pero
  nunca referenciado.
- **Causa raíz:** el CLI correcto viaja dentro del paquete `better-auth`; `jiti`
  no resuelve el alias del `tsconfig` y `drizzle-kit` convierte en enum cualquier
  `pgEnum` exportado aunque no se use.
- **Fix:** generar con `pnpm dlx auth@latest generate`, usar imports relativos en
  la cadena de configuración y borrar el enum sin uso. Las columnas `role` e
  `isActive` se ajustaron a `notNull` a mano.
- **Prevención:** usar el CLI de la versión instalada; revisar cada migración
  generada antes de aplicarla; no exportar enums sin uso.

### ERR-019 — Datos sin cachear en `/admin` con `cacheComponents`
- **Fecha:** 2026-12-13
- **Fase:** F2
- **Estado:** corregido
- **Patrón:** leer `headers()` para resolver la sesión en un Server Component
  sin declarar el segmento como bloqueante.
- **Síntoma:** “Next.js encountered uncached data during prerendering or a
  navigation” y la navegación posterior al login se quedaba en `/admin/login`.
- **Causa raíz:** con `cacheComponents`, Next valida que cada navegación muestre
  un shell instantáneo; el acceso a cookies/headers fuera de `<Suspense>` bloquea.
- **Fix:** `export const instant = false` en el layout y la página del panel,
  que dependen de la sesión en cada request.
- **Prevención:** toda ruta que lea sesión, cookies o headers decide
  explícitamente entre `<Suspense>`/`"use cache"` o `instant = false`; correr
  e2e con el servidor de desarrollo y revisar la consola.

### ERR-020 — Origen `127.0.0.1` vs `localhost` en auth
- **Fecha:** 2026-12-13
- **Fase:** F2
- **Estado:** corregido
- **Patrón:** fijar `baseURL` del cliente al `NEXT_PUBLIC_SITE_URL` con
  `127.0.0.1` mientras Playwright abría `localhost`.
- **Síntoma:** el login respondía 200 pero la sesión no se reflejaba de forma
  consistente; warnings de origen no confiable.
- **Causa raíz:** el origen del navegador y el `baseURL` declarado no coincidían.
- **Fix:** dejar que el cliente infiera el origen desde `window.location` y
  declarar `trustedOrigins` (`localhost` y `127.0.0.1`) en el servidor. En CI y
  local se usa un único origen canónico (`http://localhost:3000`).
- **Prevención:** un solo origen por entorno; no hardcodear el sitio público en
  el cliente de auth; revisar cookies y `Origin` en los tests de login.

### ERR-021 — `format:check` fallaba por CRLF en Windows
- **Fecha:** 2026-12-13
- **Fase:** F2
- **Estado:** corregido
- **Patrón:** trabajar en Windows con `core.autocrlf=true` y un Prettier que
  espera `LF`; además, archivos de F1 no estaban normalizados.
- **Síntoma:** `pnpm format:check` marcaba todos los archivos, incluso sin
  cambios reales.
- **Causa raíz:** el checkout escribía CRLF y Prettier reporta cada línea como
  distinta; también había texto y clases de Tailwind sin reflow.
- **Fix:** agregar `.gitattributes` con `* text=auto eol=lf`, correr
  `pnpm format` una vez y sumar `format:check` al CI y a `test:ci`.
- **Prevención:** no cambiar el final de línea del editor; el PR corre
  `format:check` antes de lint.

### ERR-022 — Errores de Postgres envueltos por Drizzle
- **Fecha:** 2026-12-14
- **Fase:** F3
- **Estado:** corregido
- **Patrón:** mapear los códigos `23505` / `23503` / `23514` leyendo `error.code`
  directamente del error que devuelve la mutación.
- **Síntoma:** un slug duplicado, una marca inexistente o una marca con productos
  mostraban el mensaje genérico “No se pudo completar la operación” en vez del
  mensaje accionable.
- **Causa raíz:** Drizzle envuelve el error de `postgres-js` en
  `DrizzleQueryError`; el `code` y `constraint_name` reales viven en `.cause`.
- **Fix:** `findPgError` recorre la cadena de `cause` (hasta 5 niveles) y el
  mapeo usa el nombre del constraint para distinguir duplicados, FKs de
  validación (marca/familia inexistente) y FKs en uso (marca/familia con
  productos). Si el actor de auditoría ya no existe, se responde como sesión
  inválida.
- **Prevención:** los tests de integración cubren cada constraint con su mensaje
  esperado; al agregar una constraint nueva se agrega su traducción al mapa.

### ERR-023 — Formularios duplicados durante la transición de rutas
- **Fecha:** 2026-12-14
- **Fase:** F3
- **Estado:** corregido
- **Patrón:** en Playwright, ubicar campos con `page.getByLabel("Nombre")` después
  de un `redirect()` de Server Action.
- **Síntoma:** “strict mode violation”: dos formularios con el mismo label, uno
  del segmento anterior y otro del nuevo.
- **Causa raíz:** Next conserva temporalmente el DOM del segmento anterior
  mientras completa la navegación; Playwright cuenta también los nodos ocultos.
- **Fix:** acotar cada interacción al formulario que contiene el botón de la
  acción (`page.locator("form").filter({ has: ... })`) y a los `<details>`
  correspondientes; no usar labels globales en páginas con varios formularios.
- **Prevención:** regla para e2e del panel: toda acción se busca dentro de su
  formulario y la aserción de éxito usa el estado revalidado (test ids, filas,
  botones), no solo un mensaje transitorio.

### ERR-024 — Variables de seed acopladas al arranque de la aplicación
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** validar `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` dentro de
  `src/lib/env.server.ts`, que se evalúa al importar auth/DB en cada request y
  en el build.
- **Síntoma:** `pnpm build` fallaba con “SEED_ADMIN_PASSWORD: too small” porque
  el valor local tenía 7 caracteres, aunque el seed no se estuviera ejecutando.
- **Causa raíz:** variables exclusivas del script de seed estaban en el esquema
  de entorno de runtime.
- **Fix:** `env.server.ts` valida solo `DATABASE_URL`, `BETTER_AUTH_SECRET` y
  `BETTER_AUTH_URL`; `src/db/seed.ts` valida `SEED_ADMIN_*` con Zod (contraseña
  ≥ 10) únicamente al ejecutar `pnpm db:seed`.
- **Prevención:** cada variable vive en el esquema del proceso que la usa; un
  test/build sin seed no debe depender de variables de seed.

### ERR-025 — `notFound()` en streaming responde 200 con Cache Components
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** devolver 404 desde una página dinámica con `<Suspense>`/PPR bajo
  `cacheComponents`.
- **Síntoma:** `/perfumes/<borrador>` mostraba la UI de 404 pero el status HTTP
  era 200 (soft 404), incumpliendo RF-09. `NextResponse.rewrite` con
  `status: 404` tampoco cambiaba el status en producción.
- **Causa raíz:** con Cache Components la shell se envía antes del render y fija
  el status; el `notFound()` llega durante el streaming.
- **Fix:** `src/proxy.ts` consulta si el slug está publicado antes del render;
  si no, devuelve un HTML 404 propio con `status: 404`, `noindex` y sin datos
  del producto. La página conserva `notFound()` como defensa.
- **Prevención:** los e2e deben correr también contra `pnpm start` y verificar
  `response.status()` en rutas 404; no confiar solo en el contenido visible.

### ERR-026 — Rate limit de Better Auth rompía los e2e de admin en producción
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** ejecutar varios tests de login admin en paralelo contra
  `pnpm start` (`NODE_ENV=production`).
- **Síntoma:** el formulario mostraba “Email o contraseña incorrectos” en tests
  que antes pasaban; la respuesta real de `/api/auth/sign-in/email` era 429
  (`Too many requests`).
- **Causa raíz:** Better Auth activa en producción un límite de 3 intentos de
  sign-in cada 10 s por IP; el login form mapea cualquier error a credenciales
  inválidas.
- **Fix:** Playwright inicia el webServer con `AUTH_E2E_DISABLE_RATE_LIMIT=1`,
  que desactiva el rate limit solo en esa ejecución. En producción queda el
  límite por defecto.
- **Prevención:** documentar el límite en testing/operaciones; no mostrar un
  mensaje de credenciales para errores 429/5xx (mejora pendiente de UI de login
  en F5/F6).

### ERR-027 — Caché global de catálogo/filtros desactualizada en e2e
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** cachear el listado y las opciones de filtros con `"use cache"` y
  luego insertar fixtures directamente en la base en tests de producción.
- **Síntoma:** la opción de marca recién creada no aparecía en el formulario
  (timeout de `selectOption`) y el catálogo sin filtros no mostraba productos
  nuevos.
- **Causa raíz:** las inserciones directas de prueba no pasan por las Server
  Actions que llaman a `updateTag`; la caché global de filtros/listado quedaba
  obsoleta.
- **Fix:** el listado y las opciones de filtros se consultan en cada request
  dentro de `<Suspense>`; solo la ficha de producto y el sitemap usan caché con
  etiqueta `catalog` (se invalida en cada mutación admin). Los tests usan
  además nombres/slugs únicos y limpian sus fixtures.
- **Prevención:** cachear solo datos cuya invalidación esté garantizada por el
  flujo real; los tests de e2e en producción validan el flujo de mutación real.

### ERR-028 — Búsqueda `unaccent` no encontraba nombres con apóstrofes o espacios
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** buscar con `unaccent(lower(name)) ILIKE '%término%'` usando solo
  `unaccent`.
- **Síntoma:** “JADORE” no encontraba “J'adore” y “oud mood” no encontraba
  “Oud Mood”.
- **Causa raíz:** `unaccent` quita diacríticos pero conserva apóstrofes y
  espacios; el patrón `%jadore%` no es subcadena de `j'adore`.
- **Fix:** función SQL `immutable_search_text(text)` que aplica `unaccent`,
  minúsculas y `regexp_replace('[^a-z0-9]+', '')`; los índices GIN usan esa
  expresión y la consulta normaliza el término con la misma regla. Si el
  término normalizado queda vacío, la consulta no devuelve resultados.
- **Prevención:** probar búsquedas con apóstrofes, acentos, mayúsculas y
  comodines (`%`, `_`) en integración.

### ERR-029 — Contraste y enlaces en texto en la ficha de producto
- **Fecha:** 2026-12-14
- **Fase:** F4
- **Estado:** corregido
- **Patrón:** usar `text-muted/70` para etiquetas pequeñas y `hover:underline`
  en un enlace dentro de un párrafo.
- **Síntoma:** axe reportó `color-contrast` serio en los `<dt>` y
  `link-in-text-block` en “Volver al catálogo”.
- **Causa raíz:** la opacidad reduce el contraste por debajo de 4.5:1 y el
  enlace dorado no se distingue del texto muted sin subrayado.
- **Fix:** usar el token `text-muted` completo y subrayado permanente en el
  enlace en texto. Se agregó un test axe de la ficha en e2e.
- **Prevención:** no usar opacidades sobre tokens de texto sin verificar
  contraste; enlaces dentro de párrafos siempre con subrayado visible.

### ERR-030 — `react-hooks/set-state-in-effect` al hidratar y validar el carrito
- **Fecha:** 2026-12-14
- **Fase:** F5
- **Estado:** corregido
- **Patrón:** leer `localStorage` y marcar `setValidation("loading")`
  sincrónicamente en el cuerpo de un `useEffect` del `CartProvider`.
- **Síntoma:** ESLint (React hooks) fallaba con “Calling setState synchronously
  within an effect can trigger cascading renders”.
- **Causa raíz:** el estado de hidratación/validación se actualizaba en el
  primer tick del efecto en lugar de en una transición externa o diferida.
- **Fix:** la hidratación desde `localStorage` se difiere con `setTimeout(0)` y
  se limpia el timer; la validación se inicia dentro de una función `async`
  tras un microtask y se cancela con `AbortController`. El estado del carrito se
  actualiza con updaters puros al agregar/editar/quitar.
- **Prevención:** los efectos solo sincronizan sistemas externos; los estados
  derivados de fetch/localStorage se actualizan en callbacks asincrónicos o
  reducers puros.

### ERR-031 — Nombre accesible del CTA de ficha no coincidía con su texto visible
- **Fecha:** 2026-12-14
- **Fase:** F5
- **Estado:** corregido
- **Patrón:** agregar `aria-label="Agregar {producto} {tamaño} al carrito"` a un
  botón cuyo texto visible era “Agregar al carrito”.
- **Síntoma:** axe reportó `label-content-name-mismatch` (serio): el texto
  visible no formaba parte del nombre accesible.
- **Causa raíz:** el `aria-label` personalizado estaba en español pero no
  contenía literalmente el texto visible del botón.
- **Fix:** quitar el `aria-label` y dejar que el nombre accesible sea el texto
  visible “Agregar al carrito”/“Sin stock”; el contexto lo da la ficha.
- **Prevención:** si se usa `aria-label`, incluir exactamente el texto visible
  o preferir el contenido del botón; axe en e2e cubre la ficha y el drawer.

### ERR-032 — Doble nodo oculto en streaming PPR rompía locators estrictos
- **Fecha:** 2026-12-14
- **Fase:** F5
- **Estado:** corregido
- **Patrón:** en e2e contra `pnpm start`, usar `getByTestId("product-cta")` o
  `getByText(...)` globales apenas termina `page.goto()` en una ficha no
  prerenderizada.
- **Síntoma:** Playwright lanzaba “strict mode violation: resolved to 2
  elements” con dos copias del mismo botón/párrafo; en el snapshot accesible
  solo había una visible.
- **Causa raíz:** con PPR/streaming, React envía el contenido en un contenedor
  oculto que mueve al hidratar; durante unos milisegundos coexisten la copia
  visible y la oculta. Los locators de texto/testid cuentan ambas; los locators
  por rol accesible no.
- **Fix:** en los e2e de ficha y carrito se filtra `.filter({ visible: true })`
  para interactuar solo con la copia visible; se mantiene una prueba de axe y
  de producción para detectar regresiones reales.
- **Prevención:** en páginas con PPR/Suspense, los e2e deben usar locators
  visibles o esperar a que el contenido hidrate; no alcanza con que el snapshot
  accesible muestre un solo nodo.

### ERR-033 — ESLint analizaba reportes generados por Playwright
- **Fecha:** 2026-12-14
- **Fase:** F5
- **Estado:** corregido
- **Patrón:** ejecutar `pnpm lint` con `playwright-report/` presente; el
  archivo está en `.gitignore` pero ESLint no lo ignoraba.
- **Síntoma:** miles de errores/warnings de React Hooks dentro de los bundles
  JS de `playwright-report/trace/*.js`.
- **Causa raíz:** `eslint.config.mjs` solo ignoraba `.next`, `out`, `build` y
  `next-env.d.ts`; no incluía artefactos de tests.
- **Fix:** agregar `coverage/**`, `playwright-report/**`, `test-results/**` y
  `blob-report/**` a `globalIgnores` de ESLint.
- **Prevención:** todo artefacto generado y gitignored debe estar también
  ignorado por ESLint; correr `pnpm lint` después de una ejecución e2e antes de
  commitear.

### ERR-034 — FAQ pública cacheada no reflejaba fixtures insertados directo en DB
- **Fecha:** 2026-12-15
- **Fase:** F6
- **Estado:** corregido
- **Patrón:** servir `/faq` con `getCachedPublishedFaqs` (`"use cache"`) y
  insertar preguntas de prueba directo en Postgres sin pasar por el panel.
- **Síntoma:** en el build de producción las preguntas nuevas no aparecían en
  `/faq`; dos e2e fallaban esperando los fixtures publicados.
- **Causa raíz:** `/faq` quedaba prerenderizada con la caché de `use cache`; la
  invalidación por etiqueta `catalog` solo ocurría al mutar desde Server
  Actions. Los fixtures e2e no ejecutan esas acciones.
- **Fix:** `/faq` lee `listPublishedFaqs(db)` en cada request dentro de
  `<Suspense>` (igual que el listado del catálogo); se eliminó
  `src/lib/faq/cached.ts`. El JSON-LD `FAQPage` se mantiene y las acciones
  admin siguen invalidando `catalog` para ficha y sitemap.
- **Prevención:** si un dato público es pequeño y se edita desde el panel sin
  requisito de caché, leerlo dinámicamente detrás de `<Suspense>`; si se cachea,
  los tests deben mutar por la Server Action o invalidar la etiqueta.

### ERR-035 — Locators estrictos duplicados en e2e de catálogo y FAQ (PPR/Suspense)
- **Fecha:** 2026-12-15
- **Fase:** F6
- **Estado:** corregido
- **Patrón:** usar `getByTestId("catalog-count")`, `getByText(nombre)` o
  `locator("details")` sin filtrar por visibles al navegar o esperar contenido
  de páginas con PPR/Suspense.
- **Síntoma:** Playwright fallaba por `strict mode violation` con dos nodos
  para el mismo contador, producto o pregunta; uno estaba oculto y el snapshot
  accesible mostraba uno solo. En `admin-crud` el botón de guardar dejaba el
  DOM anterior mientras la nueva FAQ todavía se renderizaba.
- **Causa raíz:** el streaming PPR y las transiciones de Next conservan
  temporalmente el DOM anterior oculto mientras llega el nuevo contenido.
- **Fix:** aplicar `.filter({ visible: true })` en los locators de contadores,
  tarjetas, nombres de producto y preguntas de FAQ; en filtros se reutiliza el
  locator filtrado para las siguientes aserciones. Se actualizó el comentario
  del test de admin que ya documentaba el patrón.
- **Prevención:** es la reaparición de ERR-032 en catálogo/FAQ; cualquier
  locator de texto o `data-testid` en una vista con PPR/Suspense debe filtrar
  visibles y evitar `.first()` como solución permanente.

### ERR-036 — Aserción e2e de privacidad buscaba una frase que el copy no usaba
- **Fecha:** 2026-12-15
- **Fase:** F6
- **Estado:** corregido
- **Patrón:** escribir un test e2e con una frase recordada (“almacenamiento
  local”) mientras el documento final decía “el carrito guarda en tu navegador”.
- **Síntoma:** `e2e/legal.spec.ts` falló en producción buscando
  `/almacenamiento local/i` en `/legal/privacidad`; la sección de cookies sí
  usaba esa frase.
- **Causa raíz:** la aserción se redactó antes de fijar el texto definitivo de
  privacidad; la frase existía en otro documento legal.
- **Fix:** la aserción verifica el texto real de privacidad (“el carrito guarda
  en tu navegador”). Suite completa en producción: 34 tests verdes.
- **Prevención:** en tests de contenido legal, usar frases literales del
  documento o encabezados estables; si el copy cambia, actualizar el test en el
  mismo cambio.

### ERR-037 — Nano Banana 3 devuelve 429 en free tier (modelo solo paid tier)
- **Fecha:** 2026-12-15
- **Fase:** UI/UX
- **Estado:** bloqueado (requiere habilitar facturación en Gemini API)
- **Patrón:** configurar `@nanobanana/mcp` con `NANOBANANA_MODEL=gemini-nano-banana-3`
  y usar una API key de Gemini sin facturación para generar un asset.
- **Síntoma:** `POST /v1beta/models/gemini-nano-banana-3:generateContent`
  devuelve HTTP 429 `RESOURCE_EXHAUSTED`; la cuota
  `generate_content_free_tier_requests` tiene límite 0 y el mensaje indica paid
  tier. El GET de metadatos del modelo sí responde 200.
- **Causa raíz:** Nano Banana 3 (`gemini-nano-banana-3`) es GA solo en paid tier
  desde 2026-12-08 y no tiene free tier. La API key es válida (el GET funciona),
  pero el proyecto no tiene facturación habilitada.
- **Fix:** pendiente de decisión del desarrollador: habilitar facturación en
  Google AI Studio o diferir los assets generados (Q-30). No se cambió a Nano
  Banana 2 ni se agregaron imágenes inventadas.
- **Prevención:** antes de generar assets con un modelo de imágenes, confirmar
  si tiene free tier/paid tier y que la facturación esté activa; un GET de
  modelo 200 no garantiza cuota de generación.

### ERR-038 — `opencode mcp list` mostraba “connected” sin autenticación real
- **Fecha:** 2026-12-15
- **Fase:** configuración MCP
- **Estado:** mitigado/documentado
- **Patrón:** validar MCP con `opencode mcp list` usando variables dummy en un
  proceso hijo mientras el proceso principal de OpenCode conservaba el entorno
  anterior, y luego invocar tools reales.
- **Síntoma:** `stitch` y `nanobanana` aparecían `connected`, pero las tools
  fallaban con HTTP 401 (“missing authentication credential”) y
  `GEMINI_API_KEY is not set`; las variables de usuario sí estaban cargadas y las
  llamadas HTTP directas con la misma key respondían 200.
- **Causa raíz:** los procesos ya iniciados de OpenCode y sus MCP conservan el
  entorno con el que se lanzaron; los cambios de variables de usuario en Windows
  no se propagan a procesos existentes. Además `mcp list` verifica la conexión
  del servidor, no la autenticación de su API.
- **Fix:** cargar las claves con `set-mcp-env.ps1` antes de abrir OpenCode (o
  reiniciar la aplicación) y verificar con una tool real (`list_models` /
  `list_projects`), no solo con `mcp list`. En la sesión de UI se usaron
  llamadas HTTP autenticadas directas para Stitch y Gemini mientras el proceso
  principal queda pendiente de reinicio.
- **Prevención:** documentar que las variables de entorno se leen al iniciar el
  proceso; no usar `opencode mcp list` como prueba de autenticación ni valores
  dummy para validar tools.

### ERR-039 — Cliente importando `siteConfig` arrastró Zod y excedió el presupuesto JS
- **Fecha:** 2026-12-15
- **Fase:** UI/UX — rediseño de home
- **Estado:** corregido
- **Patrón:** un componente cliente (`CategorySidebar`) importa `siteConfig`
  (`src/lib/site.ts`), que a su vez importa `publicEnv` (`src/lib/env.ts`) con
  Zod, para mostrar los enlaces de navegación.
- **Síntoma:** `pnpm test:lighthouse` falló con JS inicial de 205.2 / 210.8 /
  209.1 / 205.3 KB (antes 167–170 KB), superando el presupuesto de 180 KB.
- **Causa raíz:** `siteConfig` vive en el límite servidor/cliente y arrastra la
  validación Zod de variables públicas al bundle del navegador; además de
  `CategorySidebar` otras islas cliente nuevas comparten ese import.
- **Fix:** extraer `siteNav` y `legalNav` a `src/lib/navigation.ts` sin Zod/env;
  `siteConfig` los reutiliza y `CategorySidebar` importa solo `siteNav`. El JS
  bajó a 173.6 / 179.2 / 177.5 / 173.6 KB y pasa el presupuesto.
- **Prevención:** nunca importar `siteConfig`, `env.ts` ni módulos que validen
  entorno desde componentes `"use client"`; los datos estáticos compartidos
  deben vivir en módulos puros y el presupuesto de JS se corre en cada cambio
  de UI.

### ERR-040 — Opciones cacheadas del layout no reflejaban marcas/familias nuevas
- **Fecha:** 2026-12-15
- **Fase:** UI/UX — rediseño de home
- **Estado:** corregido
- **Patrón:** la barra lateral global de filtros recibía las opciones de
  marca/familia desde `getCachedCatalogFilterOptions` en el layout; los tests
  e2e crean marcas/familias directamente en Postgres con sufijos únicos y luego
  intentan seleccionarlas.
- **Síntoma:** `e2e/filters.spec.ts` agotó el tiempo esperando que
  `selectOption({ label: brand.name })` encontrara la marca recién creada; el
  snapshot mostraba solo Afnan/Armaf/Lattafa y dejaba fixtures sin limpiar.
- **Causa raíz:** el caché `"use cache"` con etiqueta `catalog` solo se invalida
  en mutaciones del admin; los fixtures directos de DB no lo invalidan. Las
  opciones de filtros son pequeñas y cambian con el catálogo, no deben quedar
  congeladas en el layout.
- **Fix:** `GET /api/catalog/filters` (rate limit 60/60 s) devuelve las opciones
  vigentes con `listCatalogFilterOptions(db)`; `CategorySidebar` las carga con
  `cache: "no-store"` al abrirse y las combina con los filtros de URL.
- **Prevención:** datos de opciones que dependen de altas/ediciones recientes
  deben consultarse al usarse o invalidarse explícitamente; si se cachean en un
  layout global, los tests que insertan directo en DB deben cubrir la
  invalidación o evitar el caché. Al fallar un e2e con fixtures, limpiar los
  registros `perfume-e2e-%`/`marca-e2e-%`/`familia-e2e-%` antes de reconstruir.

### ERR-041 — Test de nav activa medía `transform` y Tailwind 4 aplica `scale`
- **Fecha:** 2026-12-24
- **Fase:** UI/UX — hero, marcas y 3D
- **Estado:** corregido
- **Patrón:** `e2e/design-quality.spec.ts` verificaba que la barra activa de
  `SiteNav` tuviera `getComputedStyle(el).transform !== "none"`, pero la barra
  usa utilidades `scale-x-*` de Tailwind 4, que se resuelven con la propiedad
  CSS individual `scale` y no con `transform`.
- **Síntoma:** `pnpm test:design` falló en “la navegación marca la sección
  activa con barra animada”: `expected transform not to be "none", received
  "none"`.
- **Causa raíz:** en Tailwind 4 `scale-x-100`/`scale-x-0` pueden compilarse a
  `scale` en lugar de `transform: scaleX(...)`, por lo que la aserción sobre
  `transform` no reflejaba el estado real.
- **Fix:** el test verifica las clases `scale-x-100` y `transition-transform`
  de la barra (y `aria-current="page"` en el enlace); `pnpm test:design` pasó
  con 11 tests.
- **Prevención:** para estados visuales expresados con utilidades de Tailwind,
  asertar la clase o la propiedad computada que realmente usa la utilidad;
  comprobar en el navegador si `scale`/`translate`/`rotate` individuales
  reemplazan a `transform`.

### ERR-042 — Ficha e2e con textos duplicados tras añadir el despliegue de specs
- **Fecha:** 2026-12-24
- **Fase:** UI/UX — hero, marcas y 3D
- **Estado:** corregido
- **Patrón:** `e2e/product.spec.ts` usaba `visibleText(page, family.name)` y
  `visibleText(page, "Rosa")` sobre toda la página; al añadir `PerfumeUnfold`
  con la tabla de especificaciones y notas, la familia y las notas de un solo
  elemento aparecen legítimamente dos veces (resumen y despliegue).
- **Síntoma:** Playwright falló por strict mode: `getByText('Familia E2E …')`
  resolvió a 2 elementos (enlace del resumen y `<dd>` de especificaciones);
  las notas “Rosa” y “Ámbar” también se habrían duplicado.
- **Causa raíz:** el test asumía que cada texto del resumen era único en toda
  la ficha, supuesto que dejó de cumplirse con la nueva sección.
- **Fix:** el test acota las aserciones de marca, familia, descripción y notas
  a la primera sección del resumen (`main section >> first`) manteniendo
  `filter({ visible: true })`; el despliegue se valida en su propio test de
  diseño. `CI=1 pnpm test:e2e` pasó con 61 tests.
- **Prevención:** al agregar una sección que repita datos del producto, acotar
  los locators e2e al contenedor semántico correspondiente en lugar de usar
  texto global; si la duplicación es deseada, probar cada sección por separado.

### ERR-043 — Islas ocultas y `next/script` inflaron el JS inicial sobre 180 KB
- **Fecha:** 2026-12-24
- **Fase:** UI/UX — hero, marcas y 3D
- **Estado:** corregido
- **Patrón:** el layout global importaba `CategorySidebar` (panel de filtros
  oculto) y `next/script` para Umami; al añadir `SiteNav` y `HeroProductStage`
  el bundle compartido creció y `/catalogo` superó el presupuesto de 180 KB.
  Un intento de dividir drawers con React.lazy/`next/dynamic` reorganizó chunks
  y empeoró el total (181.9 / 190.8 / 183.7 / 173.7 KB).
- **Síntoma:** `pnpm test:lighthouse` falló por presupuesto excedido en
  catálogo y ficha (primera medición: 179.5 / 182.7 / 181.0 / 177.2 KB).
- **Causa raíz:** el panel de filtros, que no se muestra hasta abrir la barra
  lateral, viajaba en el chunk cliente global; además `next/script` aportaba su
  runtime aunque la variable de Umami no estuviera configurada.
- **Fix:** `CategorySidebarMount` importa `./category-sidebar` dinámicamente
  solo cuando `isOpen` es verdadero; el layout usa un `<script defer>` nativo
  para Umami (mismo comportamiento condicional sin runtime de `next/script`) y
  se descartaron los drawers perezosos experimentales. Resultado: JS 175.9 /
  179.1 / 177.4 / 173.6 KB.
- **Prevención:** overlays que inician ocultos deben cargarse al abrirse con
  import dinámico disparado por estado; evitar `next/script` si un `<script
  defer>` nativo cubre el caso; medir Lighthouse después de cada isla cliente
  nueva en lugar de aplicar lazy loading masivo sin medir.

### ERR-044 — `AddToCartButton` con `setState` síncrono en efecto (lint de React)
- **Fecha:** 2026-12-27
- **Fase:** UI/UX — carrito desde home
- **Estado:** corregido
- **Patrón:** el número animado del stepper se disparaba con un `useEffect` que
  observaba `quantity` y llamaba `setAnimation(null)` sincrónicamente cuando
  volvía a 0.
- **Síntoma:** `pnpm lint` falló con `react-hooks/set-state-in-effect` (“Calling
  setState synchronously within an effect can trigger cascading renders”).
- **Causa raíz:** la animación se modeló como sincronización de estado derivado
  dentro de un efecto en lugar de como evento de las acciones del usuario.
- **Fix:** la animación se inicia en `handleAdd`/`handleIncrement`/
  `handleDecrement` con un helper que guarda el timeout en un ref y se limpia
  en el cleanup de un efecto vacío; al volver a 0 se limpia el timeout y la
  animación en el propio handler. `pnpm lint` y los tests de diseño/e2e pasan.
- **Prevención:** para animaciones disparadas por interacción, actualizar el
  estado en el handler y usar el efecto solo para limpiar recursos externos;
  no derivar animaciones transitorias con `setState` síncrono en efectos.

### ERR-045 — Burbuja del slider se superponía al riel por posición absoluta
- **Fecha:** 2026-12-27
- **Fase:** UI/UX — slider de presupuesto
- **Estado:** corregido
- **Patrón:** `.budget-bubble` se posicionaba con `bottom` respecto a
  `.budget-slider`, que también incluía los labels de mínimo/máximo debajo del
  `input[type=range]`; el bottom calculado caía dentro del riel.
- **Síntoma:** `e2e/design-quality.spec.ts` falló: `bubbleBox.y + height`
  (558.6) superaba `sliderBox.y + 2` (539.8), es decir, la burbuja se dibujaba
  solapada sobre el track.
- **Causa raíz:** el contenedor de referencia incluía nodos adicionales debajo
  del input; la posición absoluta no se calculaba respecto al track.
- **Fix:** se añadió `.budget-control` alrededor de burbuja + input con
  `padding-top: 1.9rem`; la burbuja se ancla a ese contenedor con
  `bottom: 1.65rem` y los labels quedan fuera. El test verifica que la burbuja
  termina por encima del input y que el halo/burbuja crecen al arrastrar.
- **Prevención:** para controles con labels/leyendas debajo, envolver el track en
  un contenedor propio antes de posicionar tooltips/burbujas; testear geometría
  con `boundingBox` en el test de diseño.

### ERR-046 — Prefetch del logo descargaba el chunk de home en catálogo e inflaba el JS
- **Fecha:** 2026-12-27
- **Fase:** UI/UX — presupuesto JS
- **Estado:** corregido
- **Patrón:** el `Logo` del header/footer y la miga “Inicio” son `<Link>` a `/`;
  Next prefetcheaba la home y sus islas cliente (`HeroParallaxBackground`,
  `HeroProductStage`, `AddToCartButton`, `WishlistToggle`) en todas las rutas.
- **Síntoma:** `pnpm test:lighthouse` falló en `/catalogo` con 180.7 KB > 180 KB
  (el chunk `3x9nhqailwwmq.js` de 5.5 KB se descargaba también en ficha y FAQ).
- **Causa raíz:** el prefetch automático de enlaces a `/` descargaba el chunk de
  la home aunque el usuario estuviera en catálogo/ficha/FAQ; el presupuesto de
  180 KB mide todo el JS transferido en la carga inicial.
- **Fix:** `Logo` y la miga “Inicio” usan `prefetch={false}`. El JS pasó a
  177.6 / 175.2 / 173.5 / 169.7 KB y `pnpm test:lighthouse` pasa.
- **Prevención:** en rutas que comparten header/footer, evitar prefetch de la
  home si su bundle de islas cliente es grande; medir Lighthouse tras añadir
  islas a la home porque el coste se traslada a las rutas que enlazan a ella.

### ERR-047 — Locator por rol perdía el botón Agregar al pasar a `aria-hidden`
- **Fecha:** 2026-12-27
- **Fase:** UI/UX — test de diseño
- **Estado:** corregido
- **Patrón:** el test guardaba `getByRole("button", { name: /al carrito$/ })` y
  tras el clic el botón pasa a modo stepper con `aria-hidden="true"` y
  `disabled`, por lo que el locator por rol dejaba de resolverlo al medir la
  opacidad/desenfoque.
- **Síntoma:** `e2e/design-quality.spec.ts` agotó el timeout esperando la
  opacidad `0` del trigger.
- **Causa raíz:** el locator semántico se reevalúa en cada llamada y el elemento
  sale del árbol accesible durante la animación; el estilo visual sigue
  existiendo en el DOM.
- **Fix:** el test localiza el nodo visual con `.add-to-cart-trigger` para las
  comprobaciones de transición/blur y mantiene las búsquedas por rol para las
  acciones accesibles antes del cambio de modo.
- **Prevención:** para estados transitorios que ocultan elementos del árbol
  accesible, usar locators estructurales en aserciones de estilo y reservar los
  locators por rol para el estado accesible esperado.

### ERR-048 — Lighthouse `NO_NAVSTART` con Chrome estable en Windows local
- **Fecha:** 2026-12-27
- **Fase:** F7 — verificación Lighthouse
- **Estado:** corregido (entorno local)
- **Patrón:** `pnpm test:lighthouse` sin `CHROME_PATH` usó Chrome estable
  159.0.8154.113 del sistema; Lighthouse 13.8 falló en todas las URLs con
  `NO_NAVSTART` al procesar `TraceElements`.
- **Síntoma:** `Runtime error encountered: Something went wrong with recording
  the trace over your page load` en `/` y `/catalogo`; el trace mostraba un
  segundo `navigationStart` asociado al `history.replaceState` de hidratación.
- **Causa raíz:** el trace de Chrome estable no permitió a Lighthouse localizar
  el `navigationStart` principal en ese entorno; el mismo build pasó con el
  `chrome-headless-shell.exe` de Playwright (160.0.8195.19) usado por CI.
- **Fix:** ejecutar en Windows local con
  `CHROME_PATH=<...>\\chromium_headless_shell-1259\\chrome-headless-shell-win64\\chrome-headless-shell.exe`;
  no se cambió la configuración de CI ni los umbrales.
- **Prevención:** usar el headless shell de Playwright también en local y no
  confundir un fallo de trace del navegador con una regresión de la app; revisar
  `userAgent` en los reportes antes de tocar el código.

### ERR-049 — Fragrantica.es devuelve 403 a `fetch` de Node (reto Cloudflare)
- **Fecha:** 2026-12-27
- **Fase:** Admin — autocompletado de perfumes
- **Estado:** corregido con fallback
- **Patrón:** `fetch` de Node hacia `https://www.fragrantica.es/buscar/` y las
  fichas devolvía HTTP 403 con HTML `Just a moment...` / verificación de
  seguridad en curso.
- **Síntoma:** la investigación devolvía error antes de obtener la configuración
  Algolia o la ficha del perfume.
- **Causa raíz:** Cloudflare bloquea la huella TLS/HTTP de Node aunque se envíe
  user-agent de navegador.
- **Fix:** `requestHtml` intenta `fetch` y, ante 403/reto o error, ejecuta
  `curl` del sistema con `execFile`, argumentos fijos `-sS -L --compressed`,
  timeout y encabezados de navegador; `isChallengeHtml` detecta la página de
  reto. La clave Algolia se lee del HTML en cada consulta (sin hardcodear).
- **Prevención:** no asumir que un `fetch` desde Node funciona contra sitios con
  Cloudflare; probar el flujo real en local y en el entorno de despliegue
  (Q-31) y mantener un error claro sin bloquear la carga manual.

### ERR-050 — LCP de la home rozaba el umbral de Lighthouse (3017 ms)
- **Fecha:** 2026-12-27
- **Fase:** F7 — verificación Lighthouse
- **Estado:** corregido
- **Patrón:** la imagen LCP del hero tenía `preload` pero no `fetchPriority`;
  Lighthouse reportó `fetchpriority=high should be applied to the image preload
  request` y LCP de 3017 ms (> 3000 ms) en dos corridas.
- **Síntoma:** `largest-contentful-paint` falló por 17–47 ms en `/`.
- **Causa raíz:** el `<link rel="preload" as="image">` y el `<img>` competían sin
  prioridad alta explícita para el recurso LCP.
- **Fix:** `ProductImage` pasa `fetchPriority={preload ? "high" : undefined}` a
  `next/image`; Next reenvía la prioridad al `<img>` y al preload. LCP pasó a
  2992 ms (2819 ms en la corrida final) y la home quedó en performance 94–95.
- **Prevención:** cuando una imagen usa `preload`, acompañar con
  `fetchPriority="high"` si es el LCP; revisar la auditoría
  `lcp-discovery-insight` antes de ampliar el presupuesto.

### ERR-051 — `encType` manual en `<form action={serverAction}>` (React 19)
- **Fecha:** 2026-12-28
- **Fase:** Admin — subida de imágenes e isotipos
- **Estado:** corregido
- **Patrón:** `ImageUploadForm` y `EntityForm` especificaban
  `encType="multipart/form-data"` en un `<form>` cuyo `action` es una función
  (Server Action).
- **Síntoma:** consola del navegador en `/admin/productos/[id]`:
  “Cannot specify an encType or method for a form that specifies a function as
  the action. React provides those automatically. They will get overridden.”
- **Causa raíz:** desde React 19, cuando `action` recibe una función, React
  controla automáticamente `method`, `encType` y el envío; declarar `encType` a
  mano provoca el error de consola y React lo ignora/sobrescribe.
- **Fix:** se eliminó `encType` de `ImageUploadForm` y de `EntityForm`; el envío
  multipart de archivos lo sigue gestionando React al usar una Server Action.
  Se añadieron tests de componente que vigilan el aviso de React (86 unitarios).
- **Prevención:** en formularios con `action={formAction}` no declarar `method`
  ni `encType`; para inspección de errores de consola usar `console.error` en
  tests de componente o e2e.

### ERR-052 — Build de Vercel falla con “Entorno público inválido” por URL local
- **Fecha:** 2026-12-28
- **Fase:** F7 — primer deploy en Vercel
- **Estado:** corregido (código) + configuración pendiente en Vercel
- **Patrón:** `src/lib/env.ts` validaba `NEXT_PUBLIC_SITE_URL` con default
  `http://localhost:3000`; en Vercel faltaba la variable (o se copió el valor
  local) y `VERCEL_ENV=production` hizo fallar el build en la evaluación de
  `site-footer.tsx`/`_not-found` con “Entorno público inválido”.
- **Síntoma:** `Build error occurred` / `Failed to collect page data for
  /_not-found` y stack `src/lib/env.ts:71` → `src/lib/site.ts:1` →
  `site-footer.tsx:6`.
- **Causa raíz:** `NEXT_PUBLIC_SITE_URL` no estaba definida en el proyecto de
  Vercel (usaba el default localhost) y el build exige https/no-localhost en
  Production; además faltan otras variables de entorno del proyecto en Vercel.
- **Fix:** `resolvePublicSiteUrl` (`src/lib/env-url.ts`) usa
  `NEXT_PUBLIC_SITE_URL` explícita y, si falta, deriva
  `https://$VERCEL_PROJECT_PRODUCTION_URL` (o `VERCEL_URL` en preview);
  `resolveAuthBaseUrl` hace lo mismo para `BETTER_AUTH_URL`. Si en Vercel se
  copió `http://localhost:3000` en alguna de esas variables, se ignora y se usa
  el dominio del proyecto (los `http://` no locales siguen fallando en Zod). Se
  añadieron tests unitarios y documentación de variables obligatorias
  (`DATABASE_URL`, `BETTER_AUTH_SECRET`) y recomendadas en Vercel Production.
- **Prevención:** no copiar `.env.local` a Vercel Production; cargar
  `DATABASE_URL` de Neon y `BETTER_AUTH_SECRET` como mínimo; usar valores
  `https://` o dejar que Vercel derive la URL del proyecto. Ver deploy.md.

### ERR-053 — Warning de Vercel por `engines.node: ">=24"` sin pin de major
- **Fecha:** 2026-12-28
- **Fase:** F7 — build de Vercel
- **Estado:** corregido
- **Patrón:** `package.json` declaraba `"engines": { "node": ">=24" }`, rango
  abierto que Vercel advierte porque podría saltar automáticamente a Node 25+.
- **Síntoma:** `Warning: Detected "engines": { "node": ">=24" } in your
  package.json that will automatically upgrade when a new major Node.js Version
  is released.`
- **Causa raíz:** rango semver abierto; Vercel recomienda fijar un major.
- **Fix:** `engines.node` pasó a `"24.x"`; sin cambios de APIs ni dependencias.
- **Prevención:** fijar siempre el major LTS en `engines.node` (p. ej. `24.x`)
  y revisar el warning en builds de Vercel antes de release.

## Checklist antes de cada commit

- [ ] No hay secretos ni `.env` en el diff.
- [ ] No hay `console.log` con datos sensibles.
- [ ] Los tests nuevos cubren el caso borde.
- [ ] La documentación refleja el cambio.
- [ ] No se repite ninguno de los patrones de este log.
