# Preguntas abiertas — SESGO PERFUM

> Regla: la IA **no supone**. Las preguntas bloqueantes ya fueron respondidas;
> las que quedan afectan fases posteriores y se cierran antes de la fase
> indicada.

## Respondidas (2026-12-13)

| ID | Pregunta | Respuesta | Impacto |
| --- | --- | --- | --- |
| Q-01 | ¿Qué significa ODD? | **Outcome-Driven Development**: resultado observable + criterios + test/evidencia. | Metodología |
| Q-02 | País y moneda | **Venezuela**, precios en **USD**. | Datos, legales, envíos |
| Q-03 | Variantes de tamaño | **Sí**: todos los productos tienen al menos una variante; se soportan varias (30/50/100 ml) con precio y stock propios. | Modelo de datos, ficha, carrito |
| Q-04 | Administradores | **Multiusuario para el futuro**; hoy una sola persona. Roles `owner`/`admin`, 2FA opcional (recomendado para el owner). | Auth, admin |
| Q-05 | Imágenes | **Placeholders primero**, fotos reales después. | F3/F4 |
| Q-06 | Stack y servicios | **Aprobado**: Next.js + Neon + Drizzle + Better Auth + Vercel + UploadThing + Upstash + Umami + Sentry. | F1 |
| Q-07 | FAQ | **Borrador de la IA**, el desarrollador edita. | F3/F6 |
| Q-08 | Diseño | **Seguir el logo**: negro/dorado editorial, serif, grilla asimétrica. | F1 |
| Q-11 | ¿Precios y stock visibles públicamente o “consultar”? | **Mostrar precio en USD y disponibilidad** (sin cantidad exacta de stock). | F2/F4 |
| Q-24 | ¿Catálogo inicial? | **Seed de demo** con las 5 fragancias aportadas en `IMG/` (marcas, familias, imágenes y notas investigadas; ver `catalogo-demo.md`); precios/stock demo y lista real después. | F3/F4 |
| Q-25 | ¿Campos de producto? | **Set completo**: género, concentración, SKU, stock, notas, descripción y variantes. | F2 |
| Q-26 | ¿Email del owner? | **Cargado por el desarrollador en `.env.local`**; nunca en el repo. | F2 |

## Respondidas (2026-12-15)

| ID | Pregunta | Respuesta | Impacto |
| --- | --- | --- | --- |
| Q-09 | Datos legales/fiscales: razón social, RIF, dirección, jurisdicción. | **No hacen falta** para publicar el sitio (decisión del desarrollador). Los textos legales se publican sin identidad fiscal ni datos societarios. | F6 desbloqueada |
| Q-12 | **Filtros adicionales**: género, concentración, rango de precio, disponibilidad. | **Implementados género (`genero`) y disponibilidad (`disponible=1`)**; rango de precio y concentración quedan fuera hasta que el catálogo crezca. | Catálogo público y UI de filtros |
| Q-17 | **Registrar intents de compra** (carrito + clic WhatsApp). | **Implementado:** `order_intents` registra `cart_validated` y `whatsapp_click` sin datos personales, retención 90 días; si falla no bloquea el checkout. | API, privacidad y analítica de negocio |
| Q-21 | **Pagos**: ¿cómo cobra el negocio? | **Pago Móvil, Binance y Divisa** (de momento). Los datos para pagar y la tasa aplicable, si corresponde, se confirman por WhatsApp; no se publican credenciales ni una tasa fija. | FAQ, contacto, carrito, términos |
| Q-23 | **Impuestos/facturación**: ¿se emite factura? ¿IVA? | **No se requieren datos fiscales/facturación** para esta etapa (decisión del desarrollador). | F6 desbloqueada |
| Q-27 | **Datos del negocio para SEO local**. | **No se usará `LocalBusiness` ni datos fiscales.** El SEO local queda limitado a `Organization` con los datos públicos disponibles (nombre, URL, WhatsApp demo). Ciudad, redes y horario quedan opcionales. | F6 sin bloqueo |
| Q-29 | **Herramientas UI:** ¿cómo se accede/exporta Google Stitch y qué modelo exacto corresponde a “Nano Banana 3”? | **Acceso y modelo confirmados (2026-12-15):** Google Stitch vía MCP remoto `https://stitch.googleapis.com/mcp` con `STITCH_API_KEY`; proyecto `SESGO-PERFUM-Editorial-UI-Pass` (`projects/13321430817810094161`) con 3 pantallas de referencia. Nano Banana 3 corresponde al modelo Gemini `gemini-nano-banana-3`, configurado en el MCP local `@nanobanana/mcp`. La generación de assets requiere habilitar facturación (ver Q-30). | UI/UX y assets |

## Pendientes

| ID | Pregunta | Recomendación | Bloquea |
| --- | --- | --- | --- |
| Q-10 | ¿Dominio registrado? ¿Cuál? | `sesgoperfum.com` o similar. | F7 |
| Q-13 | ¿Búsqueda por texto en v1? | Sí, por nombre y marca con `pg_trgm`. | F4 (implementada; confirmar alcance) |
| Q-14 | ¿Solo español o multi-idioma? | Solo español; arquitectura preparada para i18n. | F4+ (UI en español) |
| Q-15 | ¿Hay tienda física? | Si existe, agregar `LocalBusiness` y dirección. | F6 |
| Q-16 | ¿Analítica sin cookies (Umami) sin banner? | Sí; informar en privacidad. | F6 |
| Q-18 | ¿Eliminar o archivar perfumes? | Archivar por defecto; borrado definitivo con confirmación. | F3 (implementado según recomendación; confirmar) |
| Q-19 | ¿Precios con impuestos incluidos? ¿Se muestran cuotas? | Precio final en USD; cuotas solo si se acuerda. | F4 (se muestra precio final en USD; cuotas no) |
| Q-20 | ¿Número de WhatsApp y horario de atención? | **Número de contacto confirmado (2026-12-28):** `04227804040` → `584227804040` en `NEXT_PUBLIC_WHATSAPP_PHONE`; correo de contacto: `sesgostore@gmail.com` en `NEXT_PUBLIC_CONTACT_EMAIL`. Horario: se verá más adelante. | Horario de atención (el número y correo ya están confirmados) |
| Q-22 | **Envíos**: ¿qué courier (MRW, Zoom, Tealca, otro), cobertura nacional, costo y retiro en tienda? | Nacional con courier; costo a cargo del cliente; retiro si hay local. | F5/F6 |
| Q-28 | ¿Aceptás que las imágenes de placeholder sean negras/doradas y se reemplacen antes del lanzamiento? | Sí. | F3/F4 (placeholder en uso) |
| Q-30 | **Facturación Gemini API para Nano Banana 3:** la API key actual responde HTTP 429 con cuota free tier 0 (el modelo `gemini-nano-banana-3` es solo paid tier). ¿Se habilita facturación en el proyecto de Google AI Studio? | Habilitar facturación para generar assets de apoyo; la UI puede avanzar sin imágenes generadas. **Diferida:** el desarrollador indicó el 2026-12-15 continuar con Google Stitch y no utilizar Nano Banana. | Assets con Nano Banana 3 (no bloquea la UI) |
| Q-31 | **Fragrantica.es en producción y alcance del autocompletado:** ¿el entorno de Vercel/staging tiene `curl` y permite consultar Fragrantica.es sin reto de Cloudflare? ¿Se confirma el uso de Fragrantica.es como fuente y los límites de isotipo (PNG/WebP/JPG ≤ 2 MB → WebP ≤ 512×512)? | Verificar el flujo real en staging/Vercel antes del release; si `curl`/Cloudflare bloquean, definir un proxy/lector permitido o dejar el autocompletado como ayuda local. La carga manual de productos y la URL de logo siguen disponibles. | F7/staging; el autocompletado no bloquea la carga manual ni el resto del admin |

## Implementado con la recomendación (pendiente de confirmación explícita)

Estas decisiones se aplicaron para no frenar F3/F4, pero **no se cierran por
suposición**: siguen en la tabla de pendientes hasta que el desarrollador las
confirme o las cambie.

- **Q-12 (respondida 2026-12-15):** filtros implementados: marca, tipo, familia
  olfativa, género (`genero`) y disponibilidad (`disponible=1`). Concentración y
  rango de precio no están en la UI pública.
- **Q-13:** búsqueda por nombre y marca sin distinguir mayúsculas ni acentos,
  con `pg_trgm` + `unaccent` (`drizzle/0001_search_indexes.sql`).
- **Q-14:** textos y metadata en español (es-VE); sin rutas por idioma.
- **Q-18:** archivar conserva historial; el borrado definitivo exige el slug
  exacto del producto (`ELIMINAR` para marca/familia/FAQ/variante/imagen).
- **Q-19:** los precios se muestran en USD como precio final; no se muestran
  cuotas ni conversión a bolívares.
- **Q-28:** las imágenes de F3/F4 son metadatos con placeholder local o URL
  `https://`; la subida real queda en F4.1.
- **Q-20 (actualizado 2026-12-28):** número de contacto `04227804040`
  configurado como `584227804040` y correo público `sesgostore@gmail.com`; el
  horario de atención queda `[POR CONFIRMAR]` y la página de contacto no inventa
  horario. El owner de producción usa el mismo correo de contacto.
- **Q-21 (actualizado 2026-12-15):** métodos confirmados: **Pago Móvil,
  Binance y Divisa**. Se muestran en FAQ, contacto, carrito y términos; los
  datos de pago y la tasa aplicable se confirman por WhatsApp. No se publican
  cuentas, credenciales ni tasa fija.
- **Q-09/Q-23/Q-27 (actualizado 2026-12-15):** el desarrollador indicó que los
  datos legales/fiscales no hacen falta. Las páginas legales quedan publicadas
  como textos informativos sin razón social, RIF, dirección ni jurisdicción
  fiscal; no se agrega `LocalBusiness`.

## Estado

Las respuestas se registran acá y en los documentos afectados. Ninguna pregunta
se cierra por suposición: se cierra con respuesta explícita o aprobación del
desarrollador.
