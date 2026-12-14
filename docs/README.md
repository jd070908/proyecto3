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
│   └── activos-imagenes.md
├── metodologia/           Cómo trabajamos
│   ├── odd.md
│   ├── branching.md
│   ├── testing.md
│   └── entornos.md
├── ideas/                 Ciclo de vida de la idea (3 etapas)
│   ├── 01-idea-naciente.md
│   ├── 02-idea-en-desarrollo.md
│   └── 03-idea-desarrollada/
├── adr/                   Architecture Decision Records
├── logs/
│   ├── errores.md         Patrones de error: qué no repetir
│   └── patrones-diseno.md Patrones de código y diseño adoptados
└── operaciones/           Runbooks (se completa antes de producción)
```

## Reglas de documentación

- **Idioma:** español.
- **Formato:** Markdown, tablas y diagramas Mermaid cuando aporten claridad.
- **Trazabilidad:** cada requisito (`RF-xx`) debe apuntar a su test y a su
  evidencia. Cada ADR registra contexto, decisión y consecuencias.
- **Fechas:** `YYYY-MM-DD`.
- **Estados:** `propuesto`, `aceptado`, `reemplazado`, `obsoleto`.
- **Secretos:** nunca se escriben valores reales; solo nombres de variables.
