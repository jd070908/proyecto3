# Feature F7 — QA, rendimiento, operación y release

- **Fase:** F7
- **Estado:** parcial — automatización y runbooks listos; staging, UAT, ZAP y
  release bloqueados por dominio/credenciales del desarrollador.
- **Fecha:** 2026-12-15
- **Rama:** `feat/f7-qa-release`

## Resultado observable

El pipeline de CI suma presupuestos de Lighthouse, auditoría de dependencias y
presupuesto de JavaScript; los procedimientos de deploy, backup, monitoreo e
incidentes están escritos sin secretos; las páginas públicas cumplen los
presupuestos medidos en móvil 4G simulado.

## Criterios de aceptación

- **Rendimiento:** `pnpm test:lighthouse` ejecuta LHCI sobre home, catálogo,
  ficha y FAQ con presupuestos de categorías, LCP, CLS, TBT y JS inicial
  (< 180 KB).
- **Seguridad:** `pnpm audit --prod --audit-level=high` corre en CI; los
  procedimientos de ZAP baseline y respuesta a incidentes están documentados.
- **Operación:** runbooks de deploy, backups/PITR, monitoreo e incidentes
  escritos y enlazados desde `docs/operaciones/README.md`.
- **Release:** checklist de deploy/rollback alineado con
  `docs/metodologia/branching.md`; sin secretos en docs.

## Evidencia de esta entrega

- `.lighthouserc.json` y `scripts/check-lighthouse-budgets.mjs`.
- `package.json`: script `test:lighthouse`.
- `.github/workflows/ci.yml`: step `pnpm audit` y job `lighthouse`.
- `.github/dependabot.yml`: actualizaciones semanales agrupadas de npm y
  GitHub Actions.
- Runbooks: `deploy.md`, `backups.md`, `incidentes.md`, `monitoreo.md`.
- `docs/operaciones/seguridad.md`: sección de ZAP baseline.
- `pnpm test:lighthouse` local (Chromium headless de Playwright):
  - home: JS 167.0 KB, performance 97
  - catálogo: JS 169.4 KB, performance 91
  - ficha: JS 170.5 KB, performance 99
  - FAQ: JS 167.1 KB, performance 100
  - LCP 0.9–1.4 s, CLS 0, TBT 28–367 ms.

## Evidencia completa de gates

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (60)
- [x] `pnpm test:integration` (45)
- [x] `pnpm build`
- [x] `CI=1 pnpm test:e2e` (40 en producción)
- [x] `pnpm test:lighthouse` (4 URLs)
- [x] `pnpm audit --prod --audit-level=high`

## Bloqueos y pendientes

- **Q-10:** dominio/DNS y URLs de staging/producción.
- **Credenciales:** Vercel/Neon/Upstash/Sentry/Umami para staging y producción.
- **ZAP baseline:** requiere URL de staging; procedimiento listo.
- **UAT manual:** móvil Android/iPhone, desktop Firefox/Safari, backup/restore
  real, Sentry/Umami activos.
- **F4.1:** UploadThing y fotos reales si entra antes del release.
- **CSP completa con nonce:** pendiente técnica F6/F7.
- **Merge a `main` y tag `v1.0.0`:** solo con UAT aprobado y dominio listo.
