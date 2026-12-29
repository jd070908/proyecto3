# Operaciones — wiki operativa

- **Propósito:** deploy, backups, monitoreo y rollback.
- **Estado:** runbooks listos (F7 parcial); activación de proveedores, staging,
  UAT y release pendientes.
- **Bloqueo:** Q-10 (dominio) y cuentas/credenciales de servicios (Vercel,
  Neon, UploadThing, Upstash, Umami, Sentry, Resend).

## Resumen operativo actual

- **Local:** Postgres 16 con `sesgo_perfum_dev` / `sesgo_perfum_test`; ver
  [base-datos.md](../../operaciones/base-datos.md).
- **API:** contratos, rate limit, health y matriz de entornos en
  [api.md](../../operaciones/api.md).
- **CI:** GitHub Actions con jobs `quality` (incluye `pnpm audit`), `lighthouse`,
  `e2e` y `secrets`; `db:migrate` antes de build/e2e/Lighthouse.
- **Variables de test:** `APP_ENV=test`, `AUTH_E2E_DISABLE_RATE_LIMIT=1` y
  `NEXT_PUBLIC_WHATSAPP_PHONE=584227804040` solo en el webServer de Playwright
  (también definidas en CI como placeholder de prueba).
- **Build:** requiere base migrada (sitemap y `generateStaticParams`) y define
  `NEXT_PUBLIC_WHATSAPP_PHONE` y `NEXT_PUBLIC_CONTACT_EMAIL` reales para
  producción. En producción/staging `BETTER_AUTH_URL` y `NEXT_PUBLIC_SITE_URL`
  deben usar `https://`.
- **Seguridad:** auditoría y controles en
  [seguridad.md](../../operaciones/seguridad.md); ADR-0007.
- **Dependencias:** Dependabot semanal en `.github/dependabot.yml` (npm y
  GitHub Actions) + `pnpm audit --prod --audit-level=high` en CI.

## Runbooks

- [Deploy](../../operaciones/deploy.md): precondiciones, migraciones, smoke
  tests y rollback.
- [Backups](../../operaciones/backups.md): PITR de Neon, backup lógico cifrado y
  restauración trimestral.
- [Incidentes](../../operaciones/incidentes.md): severidades, contención y
  postmortem.
- [Monitoreo](../../operaciones/monitoreo.md): uptime, health, Sentry/Umami y
  alertas.
- [Secretos](../../operaciones/runbook-secretos.md): inventario, rotación y
  revocación.
- [Seguridad](../../operaciones/seguridad.md): postura, ZAP baseline y riesgos
  residuales.

## Pendiente F7

- Configurar Vercel + Neon + variables de staging/producción.
- Activar PITR/backup lógico y probar una restauración.
- Configurar Upstash, Sentry, Umami y alertas de uptime.
- Ejecutar ZAP baseline contra staging y UAT manual (móvil/desktop).
- CSP completa con nonce.
- Release `v1.0.0` a `main` con tag y checklist.
- F4.1 UploadThing cuando exista token y fotos reales.
