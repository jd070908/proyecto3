# Estrategia de ramas y releases — SESGO PERFUM

- **Regla de oro:** `main` nunca se toca directamente. Solo recibe merges de
  release, ya testeados y aprobados.
- **Integración:** `develop`.
- **Features:** `feat/<id>-<slug>`.

---

## 1. Ramas

| Rama | Origen | Destino | Uso |
| --- | --- | --- | --- |
| `main` | — | — | Producción; solo merges de release |
| `develop` | `main` | — | Integración continua |
| `feat/<id>-<slug>` | `develop` | `develop` | Nuevo feature |
| `fix/<id>-<slug>` | `develop` | `develop` | Corrección no urgente |
| `docs/<slug>` | `develop` | `develop` | Documentación |
| `chore/<slug>` | `develop` | `develop` | Tooling, deps, CI |
| `test/<slug>` | `develop` | `develop` | Tests faltantes |
| `release/<version>` | `develop` | `main` | QA final y release |
| `hotfix/<slug>` | `main` | `main` + `develop` | Urgencia en producción |

Ejemplos:

```
feat/rf-20-admin-create-product
feat/rf-05-catalog-filters
fix/cart-total-rounding
docs/adr-0002-auth
chore/ci-playwright
release/1.0.0
hotfix/header-csp
```

## 2. Flujo de un feature

```bash
git switch develop
git pull
git switch -c feat/rf-20-admin-create-product

# ... commits pequeños y atómicos ...

git push -u origin feat/rf-20-admin-create-product
```

1. Abrir PR a `develop` con la plantilla.
2. CI: format, lint, typecheck, unit, integración, `db:migrate`, build y E2E
   (con a11y en Playwright).
3. Revisión (aunque sea auto-revisión asistida) y evidencia adjunta.
4. Merge a `develop` con `--no-ff` (regla de `AGENTS.md`), sin reescribir
   historia compartida.
5. Mantener la rama de feature hasta confirmar el merge; se puede borrar la
   rama remota cuando el PR esté integrado.

## 3. Release

```bash
git switch develop
git pull
git switch -c release/1.0.0
# QA, fixes menores, bump de versión, changelog
git push -u origin release/1.0.0
# PR a main (solo con staging aprobado)
```

- Tag anotado: `v1.0.0`.
- `main` se despliega a producción.
- `develop` se sincroniza con `main` después del release.
- Rollback: redeploy del tag anterior + migración compatible (expand/contract).

## 4. Hotfix

```bash
git switch main
git switch -c hotfix/csp-header
# fix + test
git push -u origin hotfix/csp-header
# PR a main; luego cherry-pick/merge a develop
```

## 5. Commits

Convención: `tipo(alcance): descripción` en imperativo.

```
feat(catalog): add brand and family filters
fix(cart): validate prices on the server
docs(odd): define acceptance criteria template
test(admin): cover optimistic locking conflict
chore(ci): run playwright on preview
```

Tipos: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `perf`, `build`,
`ci`, `revert`.

## 6. Plantilla de PR

```markdown
## Qué
- <cambio>

## Por qué
- <requisito / issue>

## Cómo probar
1. <pasos>

## Evidencia
- [ ] Unit / integración / E2E
- [ ] Captura o video
- [ ] Lighthouse / axe
- [ ] Docs actualizadas

## Riesgos
- <migración, breaking change, rollback>
```

## 7. Reglas de protección de `main`

- Prohibido push directo.
- PR obligatorio con al menos 1 aprobación.
- CI obligatorio en verde.
- Rama actualizada con `main` antes del merge.
- Sin secretos (gitleaks).
- Sin migraciones destructivas sin plan.
- Merge a `develop` con `--no-ff` y `develop` como rama de integración.

> Cuando el repo esté en GitHub, estas reglas se configuran como *branch
> protection rules*. Mientras sea local, se respetan por proceso.

## 8. Hooks locales

- `pre-commit`: lint-staged + typecheck + gitleaks.
- `pre-push`: tests unitarios.
- `commit-msg`: commitlint (opcional).

## 9. Tamaño y duración

- PR ideal: < 400 líneas cambiadas.
- Un feature por rama; no mezclar refactors grandes con features.
- Rebase sobre `develop` antes de pedir review; no merge commits locales.
- Si una rama vive más de 2 días, se parte en entregas más chicas.

## 10. Migraciones y deploy

- Migración y código viajan juntos solo si son compatibles.
- Primero expand + backfill; luego switch; luego contract.
- En producción: backup/PITR → migración → smoke tests → tráfico.
- Si falla: rollback de app y, si hace falta, migración inversa probada.

## 11. Checklist antes de mergear a `main`

- [ ] Staging probado con datos representativos.
- [ ] E2E completo verde.
- [ ] Lighthouse dentro de presupuesto.
- [ ] axe sin errores críticos.
- [ ] Revisión de headers y permisos admin.
- [ ] Backup y plan de rollback.
- [ ] Changelog y tag listos.
- [ ] Aprobación explícita del desarrollador.
