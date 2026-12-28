# Wiki — SESGO PERFUM desarrollado

- **Etapa:** 3 de 3 — cuando la idea ya está construida
- **Estado:** parcial — F0–F6 documentadas (F6 funcional); F7 parcial con
  Lighthouse CI, seguridad y runbooks; F4.1 y release pendientes.
- **Actualizado:** 2026-12-15

> Esta wiki es el manual operativo del proyecto. Cada página se completa al
> cerrar la fase correspondiente; las pendientes indican su bloqueo.

---

## Índice

| Página | Contenido | Fase | Estado |
| --- | --- | --- | --- |
| [arquitectura.md](arquitectura.md) | Capas, carpetas, decisiones, env, API y flujos | F1–F7 | vigente |
| [modelo-datos.md](modelo-datos.md) | Tablas, relaciones, invariantes, migraciones | F2/F4 | vigente |
| [admin.md](admin.md) | Login, roles, CRUD, imágenes, auditoría | F3 | vigente (uploads reales F4.1) |
| [catalogo.md](catalogo.md) | Filtros, búsqueda, paginación, caché y SEO | F4 | vigente |
| [carrito-whatsapp.md](carrito-whatsapp.md) | Carrito, validación server-side, checkout `wa.me` y API | F5/F6 | vigente (número demo y pagos confirmados) |
| [legal-seo.md](legal-seo.md) | Legales informativos, metadata, JSON-LD, FAQ pública y analítica | F6 | funcional — restan configuraciones no bloqueantes |
| [operaciones.md](operaciones.md) | Deploy, backups, monitoreo y rollback | F7 | runbooks listos; activación pendiente (Q-10/credenciales) |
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
