# Runbook — Secretos

- **Estado:** vigente (revisar antes de cada release)
- **Dueño:** desarrollador

## 1. Inventario

| Secreto | Dónde vive | Quién accede | Rotación |
| --- | --- | --- | --- |
| `DATABASE_URL` | Vercel + Neon | App | Si se compromete |
| `BETTER_AUTH_SECRET` | Vercel | App | 90 días |
| `UPLOADTHING_TOKEN` | Vercel + UploadThing | App | 90 días |
| `UPSTASH_REDIS_REST_TOKEN` | Vercel + Upstash | App | 90 días |
| `RESEND_API_KEY` | Vercel + Resend | App | 90 días |
| `SENTRY_AUTH_TOKEN` | CI | Build | 90 días |
| `SEED_ADMIN_PASSWORD` | Solo local/test | Desarrollador | Cada seed |

## 2. Reglas

- Nunca se pegan secretos en issues, PRs, chats o capturas.
- Nunca se usa `NEXT_PUBLIC_` para un secreto.
- Cada entorno tiene secretos distintos.
- 2FA en todos los paneles de proveedores.
- Acceso mínimo: solo el desarrollador y el dueño si es necesario.
- `gitleaks` bloquea commits con secretos.

## 3. Rotación

1. Generar el nuevo valor en el proveedor.
2. Cargarlo en Vercel (Production/Preview/Development según corresponda).
3. Redeploy.
4. Verificar login, subida de imágenes, rate limit y emails.
5. Revocar el valor anterior.
6. Registrar fecha y motivo en este runbook.

## 4. Fuga de secreto

1. Revocar inmediatamente en el proveedor.
2. Rotar y redeploy.
3. Revisar logs de acceso y `audit_log`.
4. Si afecta datos personales, evaluar notificación legal.
5. Documentar el incidente en `docs/operaciones/incidentes.md`.
6. Agregar la causa a `docs/logs/errores.md`.

## 5. Recuperación de acceso

- **Neon:** owner del proyecto + 2FA.
- **Vercel:** owner del team + 2FA.
- **GitHub:** owner + 2FA + recovery codes en gestor de contraseñas.
- **UploadThing/Upstash/Resend/Sentry:** email del desarrollador.

Los códigos de recuperación se guardan fuera del repo, en un gestor de
contraseñas con 2FA.
