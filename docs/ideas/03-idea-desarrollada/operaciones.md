# Operaciones — wiki operativa

- **Propósito:** deploy, backups, monitoreo y rollback.
- **Estado:** pendiente — F7 (base de datos ya documentada en
  [base-datos.md](../../operaciones/base-datos.md)).
- **Bloqueo:** Q-10 (dominio) y cuentas de servicios (Vercel, Neon,
  UploadThing, Upstash, Umami, Sentry, Resend).

## Resumen operativo actual

- **Local:** Postgres 16 con `sesgo_perfum_dev` / `sesgo_perfum_test`; ver
  [base-datos.md](../../operaciones/base-datos.md).
- **CI:** GitHub Actions con Postgres service; `db:migrate` antes de build/e2e.
- **Variable de test:** `AUTH_E2E_DISABLE_RATE_LIMIT=1` solo para Playwright.
- **Build:** requiere base migrada (sitemap y `generateStaticParams`).

## Pendiente F7

- `deploy.md`: configurar Vercel + Neon, orden `db:migrate` → deploy, previews,
  smoke tests post-deploy.
- `backups.md`: PITR de Neon, backup lógico, prueba de restauración.
- `incidentes.md`: severidades, comunicación, postmortem.
- `monitoreo.md`: Sentry, Umami, uptime y alertas.
- Rotación de secretos y checklist de lanzamiento (`entornos.md`).
- Lighthouse CI, ZAP baseline, UAT y release `v1.0.0` a `main`.
