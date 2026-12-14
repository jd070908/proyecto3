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

## Pendientes

| ID | Pregunta | Recomendación | Bloquea |
| --- | --- | --- | --- |
| Q-09 | Datos legales/fiscales: razón social, RIF, dirección, jurisdicción. | Completar antes de publicar legales. | F6 |
| Q-10 | ¿Dominio registrado? ¿Cuál? | `sesgoperfum.com` o similar. | F7 |
| Q-11 | ¿Precios y stock visibles públicamente o “consultar”? | Mostrar precio USD y stock; reduce fricción. | F2/F4 |
| Q-12 | ¿Filtros adicionales: género, concentración, rango de precio, disponibilidad? | Agregar género y disponibilidad; precio si el catálogo crece. | F4 |
| Q-13 | ¿Búsqueda por texto en v1? | Sí, por nombre y marca con `pg_trgm`. | F4 |
| Q-14 | ¿Solo español o multi-idioma? | Solo español; arquitectura preparada para i18n. | F4 |
| Q-15 | ¿Hay tienda física? | Si existe, agregar `LocalBusiness` y dirección. | F6 |
| Q-16 | ¿Analítica sin cookies (Umami) sin banner? | Sí; informar en privacidad. | F6 |
| Q-17 | ¿Registrar intents de compra (carrito + clic WhatsApp)? | Sí, sin datos personales, retención 90 días. | F5 |
| Q-18 | ¿Eliminar o archivar perfumes? | Archivar por defecto; borrado definitivo con confirmación. | F3 |
| Q-19 | ¿Precios con impuestos incluidos? ¿Se muestran cuotas? | Precio final en USD; cuotas solo si se acuerda. | F4 |
| Q-20 | ¿Número de WhatsApp y horario de atención? | Uno solo; mostrar horario en contacto/FAQ. | F5 |
| Q-21 | **Pagos**: ¿cómo cobra el negocio? (Pago Móvil, transferencia en bolívares a tasa BCV, Zelle, efectivo USD, Binance, otro). | Definir métodos y si el precio USD se convierte a VES. | F5/legal |
| Q-22 | **Envíos**: ¿qué courier (MRW, Zoom, Tealca, otro), cobertura nacional, costo y retiro en tienda? | Nacional con courier; costo a cargo del cliente; retiro si hay local. | F5/F6 |
| Q-23 | **Impuestos/facturación**: ¿se emite factura? ¿IVA 16 %? ¿precios con IVA incluido? | Consultar con contador; mostrar “precio final”. | F6 |
| Q-24 | **Catálogo inicial**: ¿tenés lista de marcas, perfumes, familias y notas? | Compartir en CSV o planilla; si no, usar seed de demo. | F3/F4 |
| Q-25 | **Campos de producto**: ¿género, concentración, SKU, stock, notas, descripción? | Incluir todos; obligatorios nombre, marca, familia, tipo, variante, precio e imagen. | F2 |
| Q-26 | **Email del owner** para crear el admin inicial. | Se carga por variable de entorno, no en el repo. | F2 |
| Q-27 | **Datos del negocio para SEO local**: teléfono, ciudad, horario, redes. | Completar para `Organization`/`LocalBusiness`. | F6 |
| Q-28 | ¿Aceptás que las imágenes de placeholder sean negras/doradas y se reemplacen antes del lanzamiento? | Sí. | F3 |

## Estado

Las respuestas se registran acá y en los documentos afectados. Ninguna pregunta
se cierra por suposición: se cierra con respuesta explícita o aprobación del
desarrollador.
