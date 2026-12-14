# SESGO PERFUM

Tienda online de perfumería (árabe y de diseñador) con catálogo filtrable, carrito y
checkout por WhatsApp, y un panel de administración separado del acceso público.

> **Estado actual: Fase 0 — Descubrimiento.** Todavía no hay código de aplicación.
> La documentación es la fuente de verdad del proyecto.

## Documentación

| Documento                                                                | Qué contiene                                          |
| ------------------------------------------------------------------------ | ----------------------------------------------------- |
| [Índice de docs](docs/README.md)                                         | Puerta de entrada a toda la documentación             |
| [Requisitos](docs/00-discovery/requerimientos-sesgo-perfum.md)           | Alcance, RF, RNF y criterios de aceptación            |
| [Plantilla de requisitos](docs/00-discovery/plantilla-requerimientos.md) | Template reutilizable para futuros proyectos          |
| [Preguntas abiertas](docs/00-discovery/preguntas-abiertas.md)            | Decisiones pendientes del desarrollador               |
| [Stack propuesto](docs/00-discovery/stack-propuesto.md)                  | Tecnologías, servicios y por qué                      |
| [Modelo de datos](docs/00-discovery/modelo-datos.md)                     | Entidades, invariantes ACID e índices                 |
| [Metodología ODD](docs/metodologia/odd.md)                               | Cómo se especifica, construye y verifica cada feature |
| [Estrategia de ramas](docs/metodologia/branching.md)                     | `main` protegida, ramas por feature, releases         |
| [Testing](docs/metodologia/testing.md)                                   | Pirámide de tests y matriz por feature                |
| [Entornos](docs/metodologia/entornos.md)                                 | Local, test, preview, staging y producción            |

## Reglas no negociables

1. **Nunca se trabaja directamente sobre `main`.** Todo cambio nace en una rama
   `feat/*`, `fix/*`, `docs/*` o `chore/*` y se integra mediante PR.
2. **`main` solo recibe releases** después de pasar tests, QA y staging.
3. **Cero secretos en el repositorio.** Claves, tokens y contraseñas viven en
   variables de entorno; `.env.example` solo documenta nombres.
4. **Ningún feature está terminado sin tests, documentación y estados de
   error/vacío/carga.**
5. **No se asume nada de diseño ni de negocio:** toda decisión ambigua se
   pregunta y se registra en `docs/00-discovery/preguntas-abiertas.md`.
6. **Los errores se documentan** en `docs/logs/errores.md` para no repetirlos.
