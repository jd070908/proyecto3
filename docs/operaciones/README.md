# Operaciones — SESGO PERFUM

Runbooks para mantener el sitio en producción. Se completan antes del release
(F7) y se revisan en cada incidente.

| Documento | Contenido | Estado |
| --- | --- | --- |
| [Secretos](runbook-secretos.md) | Inventario, rotación y revocación | vigente (revisar antes de release) |
| [Base de datos](base-datos.md) | Esquema, migraciones, seed, auth y caché | vigente F6 |
| [API pública](api.md) | Entornos, endpoints, rate limit y smoke tests | vigente F5/F6 |
| [Seguridad](seguridad.md) | Auditoría, controles, ZAP y riesgos residuales | vigente F6/F7 |
| [Deploy](deploy.md) | Deploy, migraciones, smoke tests y rollback | definido; requiere dominio/credenciales |
| [Backups](backups.md) | Backup, restauración y PITR | procedimiento definido; activación pendiente |
| [Incidentes](incidentes.md) | Severidades, comunicación y postmortem | vigente |
| [Monitoreo](monitoreo.md) | Alertas, dashboards y on-call | procedimiento definido; activación pendiente |

## Contactos

| Rol | Nombre | Canal |
| --- | --- | --- |
| Dueño del negocio | `[POR CONFIRMAR]` | WhatsApp |
| Desarrollador | `[POR CONFIRMAR]` | Email |
| Proveedor de hosting | Vercel | Dashboard |

## Regla

Ningún runbook contiene secretos. Solo indica **dónde** están y **cómo** se
rotan.
