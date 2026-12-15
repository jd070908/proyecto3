# Monitoreo y alertas — SESGO PERFUM

- **Estado:** procedimiento definido; activación de proveedores `[POR
  CONFIRMAR]` (F7). No contiene secretos.
- **Dueño:** desarrollador; on-call `[POR CONFIRMAR]`.
- **Relacionados:** [incidentes](incidentes.md), [deploy](deploy.md),
  [seguridad](seguridad.md).

## 1. Señales mínimas

| Señal | Fuente | Objetivo / alerta |
| --- | --- | --- |
| Uptime home | Monitor externo `[POR CONFIRMAR: Better Stack/UptimeRobot]` | Caída > 2 min → P1/P2 |
| Salud de API | `GET /api/health` cada 60 s desde 2 regiones | 200 con `database: "ok"`; 503/429 sostenido → alerta |
| Errores de aplicación | Sentry (`SENTRY_DSN` en Vercel) | Error rate > 1 % o nuevo error crítico |
| Latencia API | Logs/Vercel Analytics o monitor | p95 > 1 s sostenido → P2/P3 |
| Rate limit | Revisión de 429 en logs/Upstash | Pico anómalo o bloqueo masivo de tráfico legítimo |
| Analítica | Umami sin cookies (`NEXT_PUBLIC_UMAMI_WEBSITE_ID`) | Caída de visitas o script no carga |
| Deploy/CI | GitHub Actions | Job rojo en `develop` o `main` |
| Dependencias | `pnpm audit --prod --audit-level=high` en CI | Vulnerabilidad alta/crítica → revisar antes de release |

- Nota: `/api/health` tiene rate limit 30 req/min por IP; el monitor debe usar
  una frecuencia compatible (p. ej. 1 req/min) y no compartir IP con el tráfico
  de usuarios.
- No usar `/api/cart/validate` para monitoreo: genera carga y consume rate limit
  de usuarios reales.

## 2. Proveedores y configuración

- **Vercel:** activar logs de runtime y revisar deployments/rollbacks.
- **Neon:** activar alertas de consumo/almacenamiento y confirmar PITR.
- **Upstash:** configurar `UPSTASH_REDIS_REST_URL` y
  `UPSTASH_REDIS_REST_TOKEN` en producción/staging; revisar métricas de rate
  limit. Si faltan, el fallback en memoria limita por instancia (riesgo
  documentado en [seguridad](seguridad.md)).
- **Sentry:** cargar `SENTRY_DSN` (y `SENTRY_AUTH_TOKEN`/org/project solo si se
  integra en build) antes del release; verificar que un error de prueba llega
  sin datos personales.
- **Umami:** cargar `NEXT_PUBLIC_UMAMI_WEBSITE_ID` y `NEXT_PUBLIC_UMAMI_SRC`
  (https). Sin website ID no se carga script.
- Dependabot semanal configurado en `.github/dependabot.yml` (npm y GitHub
  Actions) y `pnpm audit --prod --audit-level=high` en CI.
- Los secretos se cargan desde el panel del proveedor; nunca en el repo.

## 3. Rutina operativa

### Diaria / semanal

- Revisar panel de uptime y errores de Sentry (si está configurado).
- Revisar deployments fallidos y alertas de consumo de Neon/Upstash.
- Revisar `pnpm audit` semanal (Renovate/Dependabot o ejecución local).

### Antes de cada release

- Ejecutar [checklist de deploy](deploy.md#5-checklist-de-release).
- Verificar que monitoreo y alertas estén activos y que el contacto de on-call
  esté actualizado.
- Revisar que los logs no contengan datos personales ni secretos.

## 4. Dashboards sugeridos

- **Disponibilidad:** uptime % 7/30 días de home y `/api/health`.
- **Errores:** tasa de 5xx por ruta (priorizar `/api/cart/validate` y admin).
- **Negocio:** visitas Umami, productos vistos, clics a WhatsApp (sin datos
  personales), pedidos coordinados manualmente.
- **Seguridad:** 429 por bucket, intentos de login fallidos (sin registrar
  contraseñas/emails en logs), cambios admin en `audit_log`.

## 5. Retención y privacidad

- Logs de aplicación: mínimo 30 días; auditoría (`audit_log`): mínimo 90 días.
- No registrar cuerpos de carrito, contraseñas, tokens, números de WhatsApp ni
  mensajes completos en logs/Sentry.
- Analítica sin cookies (Umami) y aviso en la política de privacidad.
