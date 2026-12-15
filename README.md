# SESGO PERFUM

Tienda online de perfumería (árabe y de diseñador) con catálogo filtrable, carrito y
checkout por WhatsApp, y un panel de administración separado del acceso público.

> **Estado actual: F5 completada.** El panel `/admin` gestiona marcas,
> familias, productos (variantes e imágenes como metadatos), FAQ y auditoría; el
> catálogo público `/catalogo` y la ficha `/perfumes/[slug]` tienen filtros,
> búsqueda, paginación, SEO, JSON-LD y 404 HTTP real; el carrito persiste en el
> navegador, valida precios/stock en `POST /api/cart/validate` y abre WhatsApp
> con un mensaje canónico; `/api/health` y el rate limit funcionan por entorno.
> Siguientes: F4.1 (subida real de imágenes, bloqueada por token), F6 (legal,
> FAQ pública, analítica, CSP completa) y F7 (QA y release). La documentación es
> la fuente de verdad del proyecto.

## Inicio rápido

```bash
pnpm install
pnpm db:migrate      # obligatorio antes de build/e2e
pnpm db:seed         # opcional: demo + owner si SEED_ADMIN_* son válidos
pnpm dev             # http://localhost:3000
```

Verificación:

```bash
pnpm format:check && pnpm lint && pnpm typecheck
pnpm test && pnpm test:integration
pnpm db:migrate && pnpm build
pnpm test:e2e
```

## Documentación

| Documento                                                      | Qué contiene                                          |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| [Índice de docs](docs/README.md)                               | Puerta de entrada a toda la documentación             |
| [Requisitos](docs/00-discovery/requerimientos-sesgo-perfum.md) | Alcance, RF, RNF y fases                              |
| [Preguntas abiertas](docs/00-discovery/preguntas-abiertas.md)  | Decisiones pendientes del desarrollador               |
| [Modelo de datos](docs/00-discovery/modelo-datos.md)           | Entidades, invariantes ACID, índices y migraciones    |
| [Features y trazabilidad](docs/features/README.md)             | RF → implementación → tests por fase                  |
| [Bitácora](docs/ideas/02-idea-en-desarrollo.md)                | Qué se hizo, decisiones, bloqueos y siguiente paso    |
| [ADRs](docs/adr/README.md)                                     | Decisiones de arquitectura (stack, diseño, catálogo)  |
| [Testing](docs/metodologia/testing.md)                         | Pirámide, matriz por feature y datos de prueba        |
| [Base de datos](docs/operaciones/base-datos.md)                | Runbook de migraciones, seed, auth y caché            |
| [API y entornos](docs/operaciones/api.md)                      | Contratos, rate limit, health y variables por entorno |
| [Errores](docs/logs/errores.md)                                | Patrones de error y prevención                        |

## Reglas no negociables

1. **Nunca se trabaja directamente sobre `main`.** Todo cambio nace en una rama
   `feat/*`, `fix/*`, `docs/*` o `chore/*` y se integra a `develop` con `--no-ff`
   (ver `AGENTS.md`).
2. **`main` solo recibe releases** después de pasar tests, QA y staging.
3. **Cero secretos en el repositorio.** Claves, tokens y contraseñas viven en
   variables de entorno; `.env.example` solo documenta nombres.
4. **Ningún feature está terminado sin tests, documentación y estados de
   error/vacío/carga.**
5. **No se asume nada de diseño ni de negocio:** toda decisión ambigua se
   pregunta y se registra en `docs/00-discovery/preguntas-abiertas.md`.
6. **Los errores se documentan** en `docs/logs/errores.md` para no repetirlos.
