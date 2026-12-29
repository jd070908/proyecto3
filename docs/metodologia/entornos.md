# Entornos y despliegue — SESGO PERFUM

---

## 1. Entornos

| Entorno | URL | Base de datos | Datos | Deploy |
| --- | --- | --- | --- | --- |
| Local | `http://localhost:3000` | Postgres Docker o rama Neon dev | Seed | `pnpm dev` |
| Test (CI) | — | Rama Neon efímera | Factories | GitHub Actions |
| Preview | `pr-<n>.<proyecto>.vercel.app` | Rama Neon por PR | Seed | Vercel |
| Staging | `staging.<dominio>` | Neon staging | Copia anonimizada | Vercel |
| Producción | `<dominio>` | Neon prod | Real | Vercel |

## 2. Variables por entorno

| Variable | Local | Preview | Staging | Prod |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | dev | rama PR | staging | prod |
| `BETTER_AUTH_SECRET` | dev | distinto | distinto | distinto |
| `BETTER_AUTH_URL` | localhost | URL preview | staging | prod |
| `NEXT_PUBLIC_SITE_URL` | localhost | preview | staging | prod |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | test | test | real | real |
| `NEXT_PUBLIC_CONTACT_EMAIL` | test | test | real | real |
| `APP_ENV` | local | preview | staging | production (se infiere) |
| `UPSTASH_*` | opcional (memoria) | opcional | recomendado | requerido |
| `UPLOADTHING_TOKEN` | dev | dev | staging | prod |
| `UPSTASH_*` | dev | dev | staging | prod |
| `RESEND_API_KEY` | opcional | opcional | staging | prod |
| `SENTRY_DSN` | opcional | sí | sí | sí |
| `SEED_ADMIN_*` | sí | sí | no | no |

**Nunca** se reutilizan secretos entre entornos. Producción usa un proyecto de
Neon y un token de UploadThing distintos.

## 3. Promoción

```
feature → PR → preview (Vercel + Neon branch)
        → develop → staging (deploy automático)
        → release/* → main → producción (deploy automático)
```

- Cada PR tiene preview y base efímera; se destruye al cerrar el PR.
- Staging se actualiza con cada merge a `develop`.
- Producción solo desde un tag de release.

## 4. Migraciones

1. Se generan con Drizzle Kit y se revisan a mano (SQL manual con
   `generate --custom`).
2. Se aplican en local y test; el build consulta la base, así que **migrar
   antes de `pnpm build`** (también en CI y Vercel).
3. Se prueban en una rama Neon con copia de staging.
4. En producción: backup → `pnpm db:migrate` → smoke tests.
5. Si falla: rollback de app; migración inversa solo si está probada.

## 5. Smoke tests post-deploy

Contra staging y producción:

- [ ] `/api/health` responde 200 con `database: "ok"`.
- [ ] `POST /api/cart/validate` rechaza un body inválido con 400 JSON.
- [ ] Home responde 200 y renderiza el logo.
- [ ] `/catalogo` lista productos publicados.
- [ ] Filtros funcionan y la URL se actualiza.
- [ ] Ficha de producto responde y muestra precio.
- [ ] Carrito agrega, valida y abre WhatsApp con el número real.
- [ ] `/admin` redirige a login sin sesión.
- [ ] Login admin funciona.
- [ ] `/sitemap.xml` y `/robots.txt` responden.
- [ ] Headers de seguridad presentes.
- [ ] Sentry recibe un error de prueba (entorno de test).

## 6. Backups y recuperación

- Neon PITR activo en staging y producción.
- Backup lógico semanal exportado a storage cifrado (retención 30 días).
- Prueba de restauración trimestral documentada.
- RPO objetivo: 24 h; RTO objetivo: 2 h.

## 7. Rollback

- **App:** redeploy del tag anterior en Vercel (inmediato).
- **DB:** migraciones expand/contract permiten que la versión anterior siga
  funcionando; si no, restaurar PITR y avisar.
- **Contenido:** las mutaciones admin quedan en `audit_log` para reconstruir.

## 8. Observabilidad

- **Errores:** Sentry (server + client) con release y usuario anónimo.
- **Logs:** estructurados (JSON) sin datos personales.
- **Analítica:** Umami (sin cookies).
- **Uptime:** monitor externo (Better Stack o UptimeRobot) sobre home y `/api/health`.
- **Alertas:** error rate > 1 %, latencia p95 > 1 s, web caída > 2 min.

## 9. Seguridad operativa

- 2FA en GitHub, Vercel, Neon, UploadThing y Upstash.
- Acceso al panel admin solo por email autorizado.
- Secretos en el gestor del proveedor, no en el repo.
- Rotación trimestral de `BETTER_AUTH_SECRET` y tokens.
- Revisión de dependencias semanal (Renovate/Dependabot).
- Logs de auditoría con retención mínima de 90 días.

## 10. Costos y límites

Ver [stack-propuesto.md](../00-discovery/stack-propuesto.md#5-servicios-costo-estimado-y-límites).
Se revisan mensualmente para evitar sorpresas de facturación.

## 11. Checklist de lanzamiento

- [ ] Dominio y DNS configurados.
- [ ] HTTPS y headers verificados.
- [ ] Legales publicados y aprobados.
- [ ] FAQ cargada.
- [ ] Catálogo real cargado y revisado.
- [ ] WhatsApp con número correcto.
- [ ] Backup y restauración probados.
- [ ] Monitoreo y alertas activos.
- [ ] UAT firmado.
- [ ] Merge a `main` y tag `v1.0.0`.
