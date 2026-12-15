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

## Pendientes

| ID | Pregunta | Recomendación | Bloquea |
| --- | --- | --- | --- |
| Q-09 | Datos legales/fiscales: razón social, RIF, dirección, jurisdicción. | Completar antes de publicar legales. | F6 |
| Q-10 | ¿Dominio registrado? ¿Cuál? | `sesgoperfum.com` o similar. | F7 |
| Q-12 | ¿Filtros adicionales: género, concentración, rango de precio, disponibilidad? | Agregar género y disponibilidad; precio si el catálogo crece. | F4+ (los filtros Must ya están en F4) |
| Q-13 | ¿Búsqueda por texto en v1? | Sí, por nombre y marca con `pg_trgm`. | F4 (implementada; confirmar alcance) |
| Q-14 | ¿Solo español o multi-idioma? | Solo español; arquitectura preparada para i18n. | F4+ (UI en español) |
| Q-15 | ¿Hay tienda física? | Si existe, agregar `LocalBusiness` y dirección. | F6 |
| Q-16 | ¿Analítica sin cookies (Umami) sin banner? | Sí; informar en privacidad. | F6 |
| Q-17 | ¿Registrar intents de compra (carrito + clic WhatsApp)? | Sí, sin datos personales, retención 90 días. | F5/F6 (no implementado en F5) |
| Q-18 | ¿Eliminar o archivar perfumes? | Archivar por defecto; borrado definitivo con confirmación. | F3 (implementado según recomendación; confirmar) |
| Q-19 | ¿Precios con impuestos incluidos? ¿Se muestran cuotas? | Precio final en USD; cuotas solo si se acuerda. | F4 (se muestra precio final en USD; cuotas no) |
| Q-20 | ¿Número de WhatsApp y horario de atención? | **Número demo confirmado:** `04249732967` → `584249732967` en `NEXT_PUBLIC_WHATSAPP_PHONE`. Horario: se verá más adelante. | Horario y confirmación del número definitivo antes del lanzamiento |
| Q-21 | **Pagos**: ¿cómo cobra el negocio? (Pago Móvil, transferencia en bolívares a tasa BCV, Zelle, efectivo USD, Binance, otro). | **Se definirán más adelante, teniendo en cuenta la tasa USDT.** No se muestran métodos ni conversión en la app por ahora. | Legal/FAQ/cierre de negocio (F6/F7; F5 no menciona métodos) |
| Q-22 | **Envíos**: ¿qué courier (MRW, Zoom, Tealca, otro), cobertura nacional, costo y retiro en tienda? | Nacional con courier; costo a cargo del cliente; retiro si hay local. | F5/F6 |
| Q-23 | **Impuestos/facturación**: ¿se emite factura? ¿IVA 16 %? ¿precios con IVA incluido? | Consultar con contador; mostrar “precio final”. | F6 |
| Q-27 | **Datos del negocio para SEO local**: teléfono, ciudad, horario, redes. | Completar para `Organization`/`LocalBusiness`. | F6 |
| Q-28 | ¿Aceptás que las imágenes de placeholder sean negras/doradas y se reemplacen antes del lanzamiento? | Sí. | F3/F4 (placeholder en uso) |

## Implementado con la recomendación (pendiente de confirmación explícita)

Estas decisiones se aplicaron para no frenar F3/F4, pero **no se cierran por
suposición**: siguen en la tabla de pendientes hasta que el desarrollador las
confirme o las cambie.

- **Q-12:** filtros implementados: marca, tipo y familia olfativa. Género,
  concentración, rango de precio y disponibilidad no están en la UI pública.
- **Q-13:** búsqueda por nombre y marca sin distinguir mayúsculas ni acentos,
  con `pg_trgm` + `unaccent` (`drizzle/0001_search_indexes.sql`).
- **Q-14:** textos y metadata en español (es-VE); sin rutas por idioma.
- **Q-18:** archivar conserva historial; el borrado definitivo exige el slug
  exacto del producto (`ELIMINAR` para marca/familia/FAQ/variante/imagen).
- **Q-19:** los precios se muestran en USD como precio final; no se muestran
  cuotas ni conversión a bolívares.
- **Q-28:** las imágenes de F3/F4 son metadatos con placeholder local o URL
  `https://`; la subida real queda en F4.1.
- **Q-20 (actualizado 2026-12-14):** número demo `04249732967` configurado
  como `584249732967`; el horario de atención queda `[POR CONFIRMAR]` y la
  página de contacto no inventa horario.
- **Q-21 (actualizado 2026-12-14):** los pagos se definirán más adelante
  teniendo en cuenta la tasa USDT; no se muestran métodos ni conversión en la
  app ni en la FAQ por ahora.

## Estado

Las respuestas se registran acá y en los documentos afectados. Ninguna pregunta
se cierra por suposición: se cierra con respuesta explícita o aprobación del
desarrollador.
