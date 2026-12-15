# Documentación — SESGO PERFUM

Este directorio es la **fuente de verdad** del proyecto. Se actualiza en el mismo
PR que el cambio de código: si una decisión no está documentada, no existe.

## Mapa

```
docs/
├── 00-discovery/          Fase 0: qué se va a construir y por qué
│   ├── plantilla-requerimientos.md
│   ├── requerimientos-sesgo-perfum.md
│   ├── preguntas-abiertas.md
│   ├── stack-propuesto.md
│   ├── modelo-datos.md
│   ├── catalogo-demo.md   Fragancias demo de IMG/, notas y fuentes
│   └── activos-imagenes.md
├── metodologia/           Cómo trabajamos
│   ├── odd.md
│   ├── branching.md
│   ├── testing.md
│   └── entornos.md
├── features/              Resultado, criterios, tests y evidencia por fase
│   ├── README.md          Matriz de trazabilidad RF → implementación → tests
│   ├── f3-admin-crud.md
│   └── f4-catalogo-publico.md
├── ideas/                 Ciclo de vida de la idea (3 etapas)
│   ├── 01-idea-naciente.md
│   ├── 02-idea-en-desarrollo.md
│   └── 03-idea-desarrollada/   Wiki operativa del sistema construido
├── adr/                   Architecture Decision Records (0001–0007)
├── logs/
│   ├── errores.md         Patrones de error: qué no repetir
│   └── patrones-diseno.md Patrones de código y diseño adoptados
├── operaciones/           Runbooks (base de datos, API, seguridad; deploy/backups en F7)
│   ├── base-datos.md
│   ├── api.md
│   └── seguridad.md       Auditoría de seguridad, controles y riesgos residuales
```
```

## Reglas de documentación

- **Idioma:** español.
- **Formato:** Markdown, tablas y diagramas Mermaid cuando aporten claridad.
- **Trazabilidad:** cada requisito (`RF-xx`) debe apuntar a su test y a su
  evidencia. Cada ADR registra contexto, decisión y consecuencias.
- **Fechas:** `YYYY-MM-DD`.
- **Estados:** `propuesto`, `aceptado`, `reemplazado`, `obsoleto`.
- **Secretos:** nunca se escriben valores reales; solo nombres de variables.
