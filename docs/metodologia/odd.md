# Metodología ODD — SESGO PERFUM

- **Definición adoptada:** *Outcome-Driven Development* (desarrollo guiado por
  resultados). Confirmado en Q-01.
- **Principio:** no se escribe código hasta que exista un resultado observable,
  un criterio de aceptación y un test que lo demuestre.

---

## 1. Por qué ODD en este proyecto

El proyecto tiene un riesgo claro: construir una tienda “bonita” que no
convierta, o un admin que falle en producción. ODD obliga a definir primero el
resultado (qué ve y logra el usuario), luego el test, y recién después el código.
Es también la forma de que la IA no invente alcance ni diseño.

## 2. Artefactos obligatorios por feature

Cada feature se documenta en `docs/features/<id>-<slug>.md` con:

1. **Resultado esperado** (una frase, medible).
2. **Actor** y contexto.
3. **Criterios de aceptación** en `Dado / Cuando / Entonces`.
4. **No objetivos** (qué no incluye).
5. **Diseño de test** (unit, integración, E2E, a11y).
6. **Riesgos y casos borde**.
7. **Evidencia** (salida de tests, captura, Lighthouse, etc.).
8. **Decisión de diseño** (ADR si aplica).

### Plantilla

```markdown
# Feature <ID> — <nombre>

## Resultado
<Qué cambia para el usuario, en una frase.>

## Actor
<Visitante / Administrador>

## Criterios de aceptación
- Dado <contexto>, cuando <acción>, entonces <resultado>.

## No objetivos
- <...>

## Diseño de test
| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | <...> | <...> |
| Integración | <...> | <...> |
| E2E | <...> | <...> |
| A11y | <...> | <...> |

## Casos borde
- <vacío, error, sin stock, sin permiso, concurrencia, mobile, red lenta>

## Evidencia
- [ ] Tests verdes
- [ ] Captura / video
- [ ] Lighthouse
- [ ] Revisión de código
```

## 3. Ciclo de trabajo

```
1. Descubrir   → pregunta al desarrollador, investiga, documenta el problema
2. Definir     → resultado + criterios + no objetivos
3. Diseñar     → modelo de datos, contrato, UI, riesgos
4. Test-first  → escribe el test que falla (rojo)
5. Implementar → el mínimo código para ponerlo en verde
6. Verificar   → unit + integración + E2E + a11y + performance
7. Documentar  → feature doc, ADR, logs, wiki
8. Integrar    → PR a develop con evidencia
```

**Regla:** si un paso no deja evidencia, no se considera hecho.

## 4. Definition of Ready (DoR)

Un feature puede empezar solo si:

- [ ] Tiene resultado y criterios de aceptación.
- [ ] Las preguntas bloqueantes están respondidas.
- [ ] El diseño visual está aprobado (si aplica).
- [ ] El modelo de datos está definido.
- [ ] Los tests están identificados.
- [ ] No depende de un feature incompleto.

## 5. Definition of Done (DoD)

- [ ] Criterios de aceptación cumplidos.
- [ ] Unit tests (dominio) y tests de integración (DB) verdes.
- [ ] E2E del flujo principal verde.
- [ ] axe sin violaciones críticas/serias.
- [ ] Lighthouse dentro de presupuesto.
- [ ] Estados de carga, vacío y error implementados.
- [ ] Responsive verificado en 360, 768 y 1440 px.
- [ ] SEO/metadata cuando aplica.
- [ ] Documentación y evidencia actualizadas.
- [ ] Sin secretos, sin `console.log` de datos sensibles.
- [ ] PR revisado y CI verde.

## 6. Trazabilidad

La matriz completa y actualizada vive en
[docs/features/README.md](../features/README.md), con un documento por fase en
`docs/features/`:

| Feature | Feature doc | Tests | Evidencia |
| --- | --- | --- | --- |
| F3 Admin CRUD | `features/f3-admin-crud.md` | `admin.integration.test.ts`, `admin-crud.spec.ts`, `admin.spec.ts` | CI + bitácora |
| F4 Catálogo público | `features/f4-catalogo-publico.md` | `filters.test.ts`, `jsonld.test.ts`, `catalog-states.test.tsx`, `catalog.integration.test.ts`, `catalog/filters/search/product/seo.spec.ts` | CI + bitácora |

Regla: un requisito sin test no está implementado; las filas pendientes quedan
explícitas en la matriz con su fase objetivo (`F4.1`, `F5`, `F6`, `F7`).

## 7. Preguntas que la IA se hace antes de codificar

**Datos y ACID**

- ¿Qué pasa si dos admins editan el mismo producto?
- ¿Qué pasa si falla la auditoría después del insert?
- ¿Qué pasa si se borra una marca con productos?
- ¿El precio es entero? ¿La moneda está definida?
- ¿El stock puede quedar negativo?
- ¿La migración es reversible o compatible hacia atrás?

**Flujos**

- ¿Qué ve el usuario sin resultados?
- ¿Qué pasa sin stock, sin imagen, sin descripción?
- ¿Qué pasa con red lenta o error 500?
- ¿El carrito sobrevive a un refresh?
- ¿El mensaje de WhatsApp se arma con precios del servidor?
- ¿Qué pasa si el producto se despublica con el carrito abierto?

**Seguridad**

- ¿La acción valida sesión y rol en el servidor?
- ¿Hay rate limit en login/contacto/checkout?
- ¿Se puede subir un SVG o un archivo gigante?
- ¿Hay secretos en el bundle o en el HTML?
- ¿Los errores filtran detalles internos?

**SEO / legal / diseño**

- ¿Cada página tiene title/description/canonical únicos?
- ¿Los filtros generan duplicados indexables?
- ¿La política de privacidad cubre WhatsApp y analítica?
- ¿El diseño se distingue de una plantilla genérica?
- ¿Funciona con teclado y lector de pantalla?

## 8. Gestión de cambios

- Un cambio de alcance se registra en `docs/ideas/02-idea-en-desarrollo.md` y en
  el ADR correspondiente.
- Si invalida un requisito, se actualiza el RF y se avisa al desarrollador.
- Si un test falla por un cambio esperado, se actualiza el test **y** se
  documenta el motivo; nunca se borra el test para “poner verde”.

## 9. Relación con la documentación

- **Idea naciente:** `docs/ideas/01-idea-naciente.md`.
- **En desarrollo:** `docs/ideas/02-idea-en-desarrollo.md` (bitácora por fase).
- **Desarrollada:** `docs/ideas/03-idea-desarrollada/` (wiki operativa).
- **Errores:** `docs/logs/errores.md`.
- **Patrones:** `docs/logs/patrones-diseno.md`.
- **Decisiones:** `docs/adr/`.

## 10. Si ODD significa otra cosa

Si el desarrollador se refería a *Observable-Driven Development* u otra
metodología, este documento se ajusta antes de F1. La base (resultado →
criterio → test → evidencia) se mantiene.
