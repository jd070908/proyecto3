# Wiki — SESGO PERFUM desarrollado

- **Etapa:** 3 de 3 — cuando la idea ya está construida
- **Estado:** parcial — F0–F5 documentadas; F4.1 y F6–F7 pendientes
- **Actualizado:** 2026-12-14

> Esta wiki es el manual operativo del proyecto. Cada página se completa al
> cerrar la fase correspondiente; las pendientes indican su bloqueo.

---

## Índice

| Página | Contenido | Fase | Estado |
| --- | --- | --- | --- |
| [arquitectura.md](arquitectura.md) | Capas, carpetas, decisiones, env, API y flujos | F1/F4/F5 | vigente |
| [modelo-datos.md](modelo-datos.md) | Tablas, relaciones, invariantes, migraciones | F2/F4 | vigente |
| [admin.md](admin.md) | Login, roles, CRUD, imágenes, auditoría | F3 | vigente (uploads reales F4.1) |
| [catalogo.md](catalogo.md) | Filtros, búsqueda, paginación, caché y SEO | F4 | vigente |
| [carrito-whatsapp.md](carrito-whatsapp.md) | Carrito, validación server-side, checkout `wa.me` y API | F5 | vigente (datos reales de pago/número por confirmar) |
| [legal-seo.md](legal-seo.md) | Legales, metadata, JSON-LD, FAQ pública y analítica | F6 | parcial — Q-09/Q-15/Q-16/Q-22/Q-23/Q-27 |
| [operaciones.md](operaciones.md) | Deploy, backups, monitoreo y rollback | F7 | pendiente — Q-10 |
| [troubleshooting.md](troubleshooting.md) | Errores conocidos y solución | continuo | vigente |
| [glosario.md](glosario.md) | Términos del dominio y del stack | continuo | vigente |

## Convenciones de la wiki

- Cada página empieza con propósito, alcance y dueño.
- Los comandos van en bloques copiables.
- Los enlaces internos son relativos.
- Si una página queda obsoleta, se marca `obsoleto` y se enlaza el reemplazo.
- Los secretos se referencian por nombre, nunca por valor.
- La documentación de descubrimiento, ADRs, bitácora y logs sigue siendo la
  fuente de verdad; la wiki resume cómo opera el sistema construido.
