# Preguntas abiertas — SESGO PERFUM

> Regla: la IA **no supone**. Cada pregunta tiene una recomendación para
> destrabar rápido, pero la decisión final es del desarrollador. Al responder,
> actualizar esta tabla y la sección correspondiente de los requerimientos.

## Bloqueantes de Fase 0/1

| ID | Pregunta | Recomendación | Bloquea |
| --- | --- | --- | --- |
| Q-01 | ¿Qué significa **ODD** en este proyecto? | *Outcome-Driven Development*: cada feature parte de un resultado observable con criterios de aceptación y evidencia de test. | F0 |
| Q-02 | ¿En qué país opera SESGO PERFUM, en qué moneda vende y qué alcance tienen los envíos? | Definir país/ciudad, moneda y política de envío antes del modelo de datos. | F2/F5/legal |
| Q-03 | ¿Un perfume se vende en **un solo tamaño** o en **variantes** (ej. 30/50/100 ml) con precio y stock propios? | Si hay más de un tamaño por fragancia, modelar `product_variants`; si no, tamaño único en `products`. | F2 |
| Q-04 | ¿Cuántas personas administrarán el catálogo? ¿Se requiere 2FA? | 1–2 admins, email + contraseña + TOTP opcional; roles `owner`/`admin`. | F2 |
| Q-05 | ¿Las fotos las aporta el negocio? ¿Cuántos productos iniciales y cuántas fotos por producto? | 40–80 productos, 2–4 fotos por producto, JPG/WebP ≥ 1200 px. | F3 |
| Q-06 | ¿Aprobás el stack propuesto (Next.js + Neon + Drizzle + Better Auth + Vercel) y los servicios (UploadThing, Upstash, Umami, Sentry)? | Sí, salvo que prefieras Supabase, Cloudflare o self-hosting. | F1 |
| Q-07 | ¿La FAQ la redacta el desarrollador o la aportás vos? | Borrador propuesto en los requisitos; el desarrollador lo edita desde `/admin`. | F3 |
| Q-08 | ¿Confirmás la dirección de diseño negro/dorado editorial del logo? ¿Tipografías y referencias? | Cormorant Garamond + Satoshi, grilla editorial, sin look genérico. | F1 |
| Q-09 | ¿Cuáles son los datos legales/fiscales del negocio y la jurisdicción? | Completar antes de publicar legales. | F6 |
| Q-10 | ¿Tenés dominio registrado? ¿Cuál es? | `sesgoperfum.com` u homólogo; define canonical y emails. | F7 |
| Q-11 | ¿Los precios se muestran públicamente o son “consultar por WhatsApp”? | Mostrar precio y stock; reduce fricción y consultas. | F2/F4 |
| Q-12 | Además de marca, tipo y familia, ¿querés filtros de género, concentración, rango de precio y disponibilidad? | Agregar género y disponibilidad; precio en fase 2 si el catálogo crece. | F4 |
| Q-13 | ¿La búsqueda por texto es necesaria en v1? | Sí, por nombre y marca, con `pg_trgm`. | F4 |
| Q-14 | ¿Solo español o prevés inglés/portugués? | Solo español en v1, arquitectura preparada para i18n. | F4 |
| Q-15 | ¿Hay tienda física o solo venta online? | Si hay local, agregar `LocalBusiness` y dirección en el footer. | F6 |
| Q-16 | ¿Se puede usar analítica sin cookies (Umami) sin banner? | Umami es cookieless; igualmente informarlo en privacidad. | F6 |
| Q-17 | ¿Querés registrar “intenciones de compra” (carrito + clic WhatsApp) para medir conversión? | Sí, sin datos personales, retención 90 días. | F5 |
| Q-18 | Al eliminar un perfume, ¿borrado definitivo o archivado? | Archivado por defecto; borrado definitivo solo con confirmación explícita. | F3 |
| Q-19 | ¿Los precios incluyen impuestos? ¿Se muestran cuotas? | Precio final con impuestos; cuotas solo si se acuerda con el negocio. | F4 |
| Q-20 | ¿El número de WhatsApp es el mismo para ventas y soporte? ¿Hay horario de atención? | Un solo número; mostrar horario en contacto y FAQ. | F5 |

## Estado

| ID | Respuesta | Fecha | Dueño |
| --- | --- | --- | --- |
| Q-01 | Pendiente | — | Desarrollador |
| Q-02 | Pendiente | — | Desarrollador |
| Q-03 | Pendiente | — | Desarrollador |
| Q-04 | Pendiente | — | Desarrollador |
| Q-05 | Pendiente | — | Desarrollador |
| Q-06 | Pendiente | — | Desarrollador |
| Q-07 | Pendiente | — | Desarrollador |
| Q-08 | Pendiente | — | Desarrollador |
| Q-09 | Pendiente | — | Desarrollador |
| Q-10 | Pendiente | — | Desarrollador |
| Q-11 | Pendiente | — | Desarrollador |
| Q-12 | Pendiente | — | Desarrollador |
| Q-13 | Pendiente | — | Desarrollador |
| Q-14 | Pendiente | — | Desarrollador |
| Q-15 | Pendiente | — | Desarrollador |
| Q-16 | Pendiente | — | Desarrollador |
| Q-17 | Pendiente | — | Desarrollador |
| Q-18 | Pendiente | — | Desarrollador |
| Q-19 | Pendiente | — | Desarrollador |
| Q-20 | Pendiente | — | Desarrollador |
