# Architecture Decision Records (ADR)

Registro de decisiones de arquitectura. Una decisión por archivo, numerada y
con estado. No se edita una decisión aceptada: se reemplaza por otra y se deja
el enlace.

| ID | Título | Estado | Fecha |
| --- | --- | --- | --- |
| [0001](0001-stack.md) | Stack de aplicación y servicios | aceptado | 2026-12-13 |
| [0002](0002-checkout-whatsapp.md) | Checkout por WhatsApp con validación server-side | aceptado | 2026-12-13 |
| [0003](0003-diseno-editorial.md) | Dirección de diseño editorial y componentes propios | aceptado | 2026-12-13 |
| [0004](0004-catalogo-publico-cache-busqueda.md) | Catálogo público: consultas, caché, búsqueda y 404 HTTP | aceptado | 2026-12-14 |
| [0005](0005-ajustes-arquitectura-f3-f4.md) | Ajustes de arquitectura tras F3 y F4 | aceptado | 2026-12-14 |
| [0006](0006-api-entornos-y-validacion-carrito.md) | API pública, entornos y validación de carrito | aceptado | 2026-12-14 |
| [0007](0007-endurecimiento-seguridad.md) | Endurecimiento de seguridad en API, auth, cookies y acceso a datos | aceptado | 2026-12-15 |
| [0008](0008-upload-jpg-postgres.md) | Subida directa de JPG en admin con compresión sharp y almacenamiento en Postgres | aceptado | 2026-12-27 |
| [0009](0009-isotipo-marca-postgres.md) | Isotipo de marca subido en el admin con almacenamiento en Postgres | aceptado | 2026-12-27 |
| [0010](0010-autocompletado-fragrantica.md) | Autocompletado de datos de perfume desde Fragrantica.es | aceptado | 2026-12-27 |

## Plantilla

```markdown
# ADR-XXXX — <título>

- Estado: propuesto | aceptado | reemplazado por ADR-YYYY | obsoleto
- Fecha: YYYY-MM-DD
- Decisores: <...>

## Contexto
<Fuerzas, restricciones, problema.>

## Decisión
<Qué se decide.>

## Consecuencias
- Positivas: <...>
- Negativas: <...>
- Neutrales: <...>

## Alternativas consideradas
| Alternativa | Por qué se descartó |
| --- | --- |

## Seguimiento
- [ ] <tarea>
```
