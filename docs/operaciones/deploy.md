# Deploy — SESGO PERFUM

- **Estado:** listo para ejecutar cuando existan dominio (Q-10) y accesos de
  Vercel/Neon. No contiene secretos.
- **Dueño:** desarrollador.
- **Relacionados:** [entornos](../../metodologia/entornos.md),
  [branching](../../metodologia/branching.md),
  [backups](backups.md), [monitoreo](monitoreo.md).

## 1. Precondiciones

- [ ] Rama `release/x.y.z` desde `develop` con CI completo en verde (quality,
  lighthouse, e2e, secrets).
- [ ] Staging desplegado desde `develop` y UAT aprobado.
- [ ] `pnpm audit --prod --audit-level=high` sin vulnerabilidades altas o
  excepción documentada.
- [ ] **Base persistente creada:** proyecto/rama Neon de producción con las
  migraciones aplicadas y el catálogo actual importado desde el respaldo local
  (ver [base-datos.md](base-datos.md#transferencia-del-catálogo-local-a-producción-neon)).
  Nunca usar la base local ni `db:push` en producción.
- [ ] Variables de entorno cargadas en Vercel para Production (ver
  [entornos](../../metodologia/entornos.md)):
  - **Obligatorias:** `DATABASE_URL` (connection string pooled de la rama
    `production` de Neon) y `BETTER_AUTH_SECRET` (≥ 32 caracteres aleatorios,
    distinto por entorno).
  - **Recomendadas:** `NEXT_PUBLIC_WHATSAPP_PHONE` (solo dígitos, 10–15, p. ej.
    `584227804040`), `NEXT_PUBLIC_CONTACT_EMAIL` (correo público de contacto,
    p. ej. `sesgostore@gmail.com`), `NEXT_PUBLIC_SITE_URL` y `BETTER_AUTH_URL`
    (`https://<dominio-real>`), `APP_ENV=production` (opcional: se infiere de
    `VERCEL_ENV`). Si faltan `NEXT_PUBLIC_SITE_URL`/`BETTER_AUTH_URL`, el build
    las deriva de `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` con `https://`.
  - **Opcionales:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
    `UPLOADTHING_TOKEN`, `SENTRY_DSN`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`,
    `NEXT_PUBLIC_UMAMI_SRC`.
  - No copiar valores locales (`http://localhost:3000`) a Production. Si se
    copian por error, en Vercel se ignoran automáticamente y se usa el dominio
    `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` con `https://`.
- [ ] `NEXT_PUBLIC_SITE_URL` y `BETTER_AUTH_URL`, si están definidas en
  Production con un dominio no local, usan `https://`; cualquier URL `http://`
  no local o `localhost` sin dominio de Vercel disponible hace fallar el build
  con `VERCEL_ENV=production`. El warning de Node se evita con
  `engines.node = "24.x"` en `package.json`.
- [ ] Backup/PITR verificado según [backups](backups.md).
- [ ] Tag anotado previsto: `vX.Y.Z` y changelog listo.

## 2. Orden de despliegue

1. **Backup/PITR:** confirmar que Neon tiene PITR activo y anotar el punto de
   restauración previo.
2. **Migraciones:** ejecutar contra la base de producción con la
   `DATABASE_URL` del entorno (nunca `db:push`):

   ```bash
   pnpm db:migrate
   ```

   Las migraciones deben ser compatibles expand/contract con la versión
   anterior.
   - **Primera vez con catálogo local:** exportar el catálogo (`pnpm
     db:export-catalog`), revisar con `pnpm db:import-catalog -- --input
     backups/<archivo>.json --dry-run` y confirmar con `--replace` sobre la base
     Neon recién migrada; luego crear el owner con `pnpm db:create-owner` usando
     las variables de producción. El detalle está en
     [base-datos.md](base-datos.md#transferencia-del-catálogo-local-a-producción-neon).
3. **Deploy de app:** merge de `release/x.y.z` a `main` y tag `vX.Y.Z`; Vercel
   construye desde `main` con las variables de Production. El build ejecuta
   `next build` y consulta la base para sitemap/`generateStaticParams`.
4. **Smoke tests post-deploy** (sección 3).
5. **Tag y release notes:** publicar el tag en GitHub y registrar fecha,
   versión y evidencia en la bitácora.

## 3. Smoke tests post-deploy

Reemplazar `BASE_URL` por el dominio real:

```bash
curl -fsS "$BASE_URL/api/health"
curl -fsS -o /dev/null -w "%{http_code}\n" "$BASE_URL/"
curl -fsS -o /dev/null -w "%{http_code}\n" "$BASE_URL/catalogo"
curl -fsS -o /dev/null -w "%{http_code}\n" "$BASE_URL/faq"
curl -fsS -o /dev/null -w "%{http_code}\n" "$BASE_URL/sitemap.xml"
curl -fsS -o /dev/null -w "%{http_code}\n" "$BASE_URL/robots.txt"
curl -sS -o /dev/null -w "%{http_code}\n" -X POST "$BASE_URL/api/cart/validate" \
  -H "Content-Type: application/json" -d '{"items":[]}'
```

- [ ] `/api/health` devuelve 200 con `database: "ok"` y entorno esperado.
- [ ] Home, catálogo, ficha de producto, FAQ y contacto renderizan.
- [ ] Filtros y búsqueda funcionan; ficha muestra precio y disponibilidad.
- [ ] Carrito agrega, valida en servidor y abre WhatsApp con el número real.
- [ ] `/admin` redirige a `/admin/login`; login y logout funcionan; cookie
  HttpOnly visible solo en cabeceras.
- [ ] Headers de seguridad presentes (CSP parcial, HSTS, nosniff, COOP/CORP,
  X-Frame-Options) y `/api/health` sin detalles internos.
- [ ] `POST /api/cart/validate` devuelve 400 JSON con `items: []`.
- [ ] Rate limit responde 429 si se supera el límite (probar en staging, no
  producción).
- [ ] Umami registra visita si está configurado; Sentry recibe error de prueba
  en staging.
- [ ] Revisión visual móvil/desktop y enlaces legales/WhatsApp.

## 4. Rollback

- **App:** redeploy inmediato del tag anterior en Vercel (o `vercel rollback` si
  está disponible en la cuenta). Confirmar `/api/health` y smoke tests.
- **DB:** si una migración incompatible causó el incidente, restaurar PITR al
  punto previo según [backups](backups.md) y avisar al equipo. Si la migración
  fue expand/contract, la versión anterior puede seguir operando sin restaurar.
- **Contenido:** usar `audit_log` para reconstruir cambios si hace falta.
- **Registro:** documentar el incidente en [incidentes](incidentes.md) y el
  error en `docs/logs/errores.md` si aplica.

## 5. Checklist de release

- [ ] CI completo verde en `release/x.y.z`.
- [ ] Staging probado y UAT firmado.
- [ ] Lighthouse dentro de los presupuestos (`pnpm test:lighthouse`).
- [ ] `pnpm audit --prod --audit-level=high` revisado.
- [ ] Backups/PITR confirmados.
- [ ] Plan de rollback comunicado.
- [ ] Merge a `main` con `--no-ff`, tag `vX.Y.Z` y deploy verificado.
- [ ] `develop` sincronizado con `main` tras el release.

## 6. Pendientes que bloquean el release

- Dominio y DNS (Q-10) y accesos de Vercel/Neon del desarrollador.
- `UPLOADTHING_TOKEN` para F4.1 si se incluye antes del release.
- Credenciales de Upstash, Sentry y Umami para staging/producción.
- ZAP baseline contra staging (procedimiento en
  [seguridad.md](seguridad.md#5-escaneo-zap-baseline-staging)).
