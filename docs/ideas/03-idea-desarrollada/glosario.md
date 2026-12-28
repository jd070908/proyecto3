# Glosario — SESGO PERFUM

| Término | Significado |
| --- | --- |
| **Árabe / diseñador** | Tipo de perfume (`arabe` / `disenador`) usado en filtros y ficha |
| **Familia olfativa** | Clasificación del perfume (Oriental, Amaderada, Floral, etc.) |
| **Variante** | Tamaño de un producto (30/50/100 ml) con precio y stock propios |
| **SKU** | Código único de inventario por variante |
| **Slug** | Identificador legible en URL (minúsculas, sin acentos, con guiones) |
| **Centavos / `priceCents`** | Precio entero en centavos de USD; nunca `float` |
| **Borrador / publicado / archivado** | Estados de `products.status` |
| **Publicar** | Pasar a `published` cumpliendo ≥ 1 imagen y ≥ 1 variante activa con precio > 0 |
| **Archivar** | Retirar del público conservando datos e historial y `publishedAt` |
| **Auditoría (`audit_log`)** | Registro append-only de mutaciones admin con actor y diff |
| **Owner / admin** | Roles de `user`; `owner` es el rol superior |
| **RSC / Server Action** | React Server Components y funciones de servidor de Next.js |
| **Cache Components / PPR** | Modelo de Next 16 con `cacheComponents` y `partialPrefetching` |
| **`use cache` / `cacheTag` / `updateTag`** | Directiva y funciones de caché de Next usadas en ficha y sitemap |
| **Proxy** | `src/proxy.ts` de Next 16 (antes middleware), usado para 404 HTTP real |
| **ODD** | Outcome-Driven Development: resultado → criterios → test → implementación |
| **RF / RNF** | Requisito funcional / no funcional |
| **HU** | Historia de usuario |
| **ADR** | Architecture Decision Record |
| **Q-xx** | Pregunta abierta registrada en `docs/00-discovery/preguntas-abiertas.md` |
| **F0–F7** | Fases del proyecto (F4.1 añadida para uploads reales) |
| **UploadThing** | Servicio de storage de imágenes aprobado para F4.1 |
| **Umami** | Analítica sin cookies aprobada para F6 |
| **Sentry** | Monitoreo de errores aprobado para F6/F7 |
| **Upstash Redis** | Rate limiting aprobado para F5/F6 |
| **Neon** | PostgreSQL gestionado para producción/preview |
| **Vercel** | Hosting de la app |
| **API env (`APP_ENV`)** | Entorno lógico de la API: local/test/preview/staging/production (se infiere de VERCEL_ENV/NODE_ENV) |
| **`/api/health`** | Endpoint dinámico que verifica la base y devuelve entorno/estado |
| **`/api/cart/validate`** | Endpoint que recalcula precios/stock y arma el checkout WhatsApp |
| **Rate limit** | Límite por IP hasheada con Upstash REST o fallback en memoria |
| **Drawer del carrito** | Panel lateral con `<dialog>` nativo para editar el carrito |
