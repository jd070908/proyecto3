# Operaciones — SESGO PERFUM

Runbooks para mantener el sitio en producción. Se completan antes del release
(F7) y se revisan en cada incidente.

| Documento | Contenido | Estado |
| --- | --- | --- |
| [Secretos](runbook-secretos.md) | Inventario, rotación y revocación | borrador |
| [Base de datos](base-datos.md) | Esquema, migraciones, seed, auth y caché | vigente F4 |
| [API pública](api.md) | Entornos, endpoints, rate limit y smoke tests | vigente F5 |
| `deploy.md` | Deploy, migraciones y smoke tests | pendiente F7 |
| `backups.md` | Backup, restauración y PITR | pendiente F7 |
| `incidentes.md` | Severidades, comunicación y postmortem | pendiente F7 |
| `monitoreo.md` | Alertas, dashboards y on-call | pendiente F7 |

## Contactos

| Rol | Nombre | Canal |
| --- | --- | --- |
| Dueño del negocio | `[POR CONFIRMAR]` | WhatsApp |
| Desarrollador | `[POR CONFIRMAR]` | Email |
| Proveedor de hosting | Vercel | Dashboard |

## Regla

Ningún runbook contiene secretos. Solo indica **dónde** están y **cómo** se
rotan.
