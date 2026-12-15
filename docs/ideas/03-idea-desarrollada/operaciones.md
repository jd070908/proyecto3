# Operaciones — wiki operativa

- **Propósito:** deploy, backups, monitoreo y rollback.
- **Estado:** pendiente — F7 (base de datos ya documentada en
  [base-datos.md](../../operaciones/base-datos.md)).
- **Bloqueo:** Q-10 (dominio) y cuentas de servicios (Vercel, Neon,
  UploadThing, Upstash, Umami, Sentry, Resend).

## Resumen operativo actual

- **Local:** Postgres 16 con `sesgo_perfum_dev` / `sesgo_perfum_test`; ver
  [base-datos.md](../../operaciones/base-datos.md).
- **API:** contratos, rate limit, health y matriz de entornos en
  [api.md](../../operaciones/api.md).
- **CI:** GitHub Actions con Postgres service; `db:migrate` antes de build/e2e.
- **Variables de test:** `AUTH_E2E_DISABLE_RATE_LIMIT=1` y
  `NEXT_PUBLIC_WHATSAPP_PHONE=584120000000` solo en el webServer de Playwright
  (también definidas en CI como placeholder de prueba).
- **Build:** requiere base migrada (sitemap y `generateStaticParams`) y define
  `NEXT_PUBLIC_WHATSAPP_PHONE` real para producción.

## Pendiente F7

- `deploy.md`: configurar Vercel + Neon, orden `db:migrate` → deploy, previews,
  smoke tests post-deploy.
- `backups.md`: PITR de Neon, backup lógico, prueba de restauración.
- `incidentes.md`: severidades, comunicación, postmortem.
- `monitoreo.md`: Sentry, Umami, uptime y alertas.
- Rotación de secretos y checklist de lanzamiento (`entornos.md`).
- Lighthouse CI, ZAP baseline, UAT y release `v1.0.0` a `main`.
