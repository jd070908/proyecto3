# Idea en desarrollo — bitácora

- **Etapa:** 2 de 3 — mientras se construye
- **Actualizado:** 2026-12-13
- **Fase actual:** F0 — Descubrimiento (esperando respuestas)

> Este archivo se actualiza en cada PR. Registra qué se hizo, qué se decidió,
> qué se bloqueó y qué sigue. No reemplaza a los requisitos ni a los ADRs.

---

## Estado por fase

| Fase | Estado | Notas |
| --- | --- | --- |
| F0 Descubrimiento | 🟡 En curso | Documentos base creados; faltan respuestas |
| F1 Fundaciones | ⚪ Pendiente | Bloqueada por Q-06 y Q-08 |
| F2 Datos + Auth | ⚪ Pendiente | Bloqueada por Q-02, Q-03, Q-04 |
| F3 Admin CRUD | ⚪ Pendiente | Bloqueada por Q-05, Q-07 |
| F4 Catálogo | ⚪ Pendiente | Depende de F2/F3 |
| F5 Carrito + WhatsApp | ⚪ Pendiente | Depende de F4 |
| F6 Legal/SEO/Analytics | ⚪ Pendiente | Depende de Q-09, Q-15, Q-16 |
| F7 QA + Release | ⚪ Pendiente | Depende de todo |

## Bitácora

### 2026-12-13 — F0: arranque

**Hecho**

- Repositorio Git inicializado con `main` vacía y rama `docs/00-discovery`.
- Logo recibido en `IMG/` (negro + dorado, serif).
- Plantilla de requerimientos creada.
- Requisitos de SESGO PERFUM v0.1.
- Stack, modelo de datos, ODD, branching, testing y entornos documentados.
- Logs de errores y patrones creados.
- Preguntas abiertas priorizadas.

**Decisiones**

- Monolito modular Next.js, no microservicios.
- Postgres + Drizzle, no Firebase.
- Checkout por WhatsApp con validación server-side de precios.
- Admin en `/admin`, sin enlace público.
- Documentación en tres etapas de idea.

**Bloqueos**

- Respuestas a Q-01…Q-08 antes de F1.
- Confirmación de país/moneda antes de F2.

**Siguiente**

1. El desarrollador responde las preguntas.
2. Aprobar requisitos y stack.
3. Crear rama `feat/f1-foundation` y arrancar F1.

---

## Registro de cambios de alcance

| Fecha | Cambio | Motivo | Impacto |
| --- | --- | --- | --- |
| 2026-12-13 | v0.1 inicial | Puesta en marcha | Ninguno |

## Enlaces

- [Requisitos](../00-discovery/requerimientos-sesgo-perfum.md)
- [Preguntas](../00-discovery/preguntas-abiertas.md)
- [ADRs](../adr/README.md)
- [Errores](../logs/errores.md)
