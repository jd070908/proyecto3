# Incidentes — SESGO PERFUM

- **Estado:** procedimiento vigente; contactos y on-call `[POR CONFIRMAR]`.
- **Dueño:** desarrollador.
- **Relacionados:** [monitoreo](monitoreo.md), [deploy](deploy.md),
  [runbook-secretos](runbook-secretos.md), [seguridad](seguridad.md).

## 1. Severidades

| Nivel | Criterio | Ejemplos | Respuesta objetivo |
| --- | --- | --- | --- |
| **P1 — Crítico** | Sitio caído, checkout inutilizable o fuga de datos/secretos confirmada | Base caída > 5 min; sesión admin comprometida; fuga de `DATABASE_URL` | Inmediata; contener y comunicar |
| **P2 — Alto** | Función principal degradada o riesgo de seguridad activo | Login admin caído; catálogo sin productos; rate limit desactivado | < 30 min |
| **P3 — Medio** | Función secundaria degradada con workaround | Búsqueda lenta; error en una página legal; webhook/analítica caída | < 4 h |
| **P4 — Bajo** | Cosmético o sin impacto de negocio | Texto visual, warning no crítico | Próximo ciclo |

## 2. Detección y primer contacto

- Alertas de [monitoreo](monitoreo.md) (uptime, Sentry, health check).
- Reporte del dueño o cliente por WhatsApp.
- CI/CD fallido o revisión de `pnpm audit`.

Ante un incidente:

1. **Contener:** si hay sospecha de secreto filtrado, revocar y rotar según
   [runbook-secretos](runbook-secretos.md). Si hay compromiso de sesión admin,
   desactivar usuario/sesión y rotar `BETTER_AUTH_SECRET`.
2. **Registrar hora UTC, síntoma, sistemas afectados y acciones tomadas** en el
   canal acordado `[POR CONFIRMAR: WhatsApp/email]`.
3. **Asignar responsable** (`[POR CONFIRMAR: desarrollador/dueño]`).
4. **Comunicar estado** al dueño con periodicidad acordada (P1 cada 30 min).
5. **Mitigar y verificar** con smoke tests de [deploy](deploy.md).

## 3. Seguridad y datos personales

- No pegar secretos, tokens, contraseñas ni datos personales en el chat del
  incidente, issues o capturas.
- Si se expusieron datos de WhatsApp o de clientes: contener acceso, revisar
  logs de proveedores, evaluar notificación y documentar decisión.
- Si se sospecha acceso a la base: revisar `audit_log`, sesiones activas y logs
  de Neon/Vercel; rotar credenciales.
- Si el incidente involucra a un proveedor (Vercel, Neon, Upstash,
  UploadThing), abrir ticket y conservar evidencia.

## 4. Postmortem (dentro de 48 h)

Plantilla breve:

```markdown
## Incidente YYYY-MM-DD — <título>
- Severidad: P?
- Duración: inicio UTC → mitigación UTC → resolución UTC
- Impacto: <usuarios/funciones/datos afectados>
- Detección: <cómo se detectó>
- Causa raíz: <qué falló y por qué>
- Mitigación y resolución: <acciones>
- Prevención: <tests, alertas, cambios de proceso>
- Documentos actualizados: docs/logs/errores.md, bitácora, runbooks
```

- Registrar el error en `docs/logs/errores.md` con patrón, síntoma, causa, fix
  y prevención.
- Agregar o ajustar un test/automatización para que no se repita.
- Actualizar la bitácora y, si cambia la arquitectura, un ADR.

## 5. Simulacro

- Antes del release: probar restauración de backup y un rollback de app en
  staging.
- Registrar fecha y resultado en [backups](backups.md) y este runbook.
