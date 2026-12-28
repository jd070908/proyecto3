# ADR-0010 — Autocompletado de datos de perfume desde Fragrantica.es

- **Estado:** aceptado
- **Fecha:** 2026-12-27
- **Decisores:** desarrollador + agente (pedido explícito de investigar datos de
  perfumes con información de `fragrantica.es` para autocompletar el formulario)

## Contexto

- El alta/edición de productos exige escribir nombre, familia, género,
  concentración, notas y descripción a mano, lo que es lento y propenso a
  errores.
- El desarrollador pidió una opción de autocompletado cuyo origen de datos sea
  **Fragrantica.es**; no se deben inventar datos ni sustituir la fuente por
  generación con IA.
- Fragrantica.es responde HTTP 403 con `fetch` de Node en el entorno local
  (reto de Cloudflare). La búsqueda de su página `/buscar/` usa Algolia en el
  cliente con una clave dinámica protegida que se inyecta en el HTML, y las
  fichas de producto son HTML con la descripción factual y la pirámide de
  notas.
- No se agregaron dependencias: Playwright ya está en `devDependencies` para
  tests, pero no es viable como navegador en runtime serverless.

## Decisión

1. **Módulo aislado y sin escrituras:** `src/lib/admin/fragrantica.ts` contiene
   transporte, parseo y mapeo; no toca la base ni el cliente. La Server Action
   `researchPerfumeAction` solo devuelve un parche de campos para que el admin
   lo revise y guarde explícitamente.
2. **Alcance de la extracción:** nombre, marca, familia olfativa (texto),
   género (`femenino`/`masculino`/`unisex`), concentración cuando aparece de
   forma explícita, notas de salida/corazón/fondo, descripción factual (máximo
   2000 caracteres) y URL de la ficha como fuente. No se extraen reseñas, votos,
   imágenes ni perfiles.
3. **Transporte controlado:** solo se hacen GET a URLs construidas sobre
   `https://www.fragrantica.es` (nunca una URL arbitraria del usuario). Se
   intenta `fetch` con user-agent de navegador y, si responde 403/reto de
   Cloudflare o falla, se usa el binario `curl` del sistema con los mismos
   encabezados, tiempo máximo y sin shell. La clave Algolia y el app id se leen
   en cada consulta del HTML de `/buscar/`; no se hardcodean secretos.
4. **Búsqueda y coincidencia:** se consulta el índice Algolia
   `fragrantica_perfumes` con Zod para los hits; `pickBestHit` normaliza
   acentos/mayúsculas, exige marca compatible y puntúa coincidencia exacta de
   nombre, prefijo/contiene y popularidad. Antes de pedir la ficha se valida el
   slug con expresión regular. Hay un segundo intento usando solo el nombre.
5. **Parseo:** se lee la descripción de `#perfume-description-content` (o
   `meta[name=description]`), los tres niveles de `<pyramid-level-new>` con sus
   etiquetas `.pyramid-note-label`, y por expresiones regulares la familia,
   género y concentración. Cada nivel admite hasta 20 notas únicas.
6. **Mapeo de familia:** `matchFamilyId` intenta coincidencia exacta por
   nombre/slug y luego reglas por palabras clave (amaderada, oriental,
   gourmand, floral, chipre, fresca/aromática). Si no hay coincidencia, no se
   pisa la familia actual y el mensaje sugiere la familia de Fragrantica.
7. **Acción y UI:** la acción exige `requireAdminUser()`, valida entrada con
   Zod (nombre 2–120, marca UUID), verifica que la marca exista y aplica rate
   limit de 15/min por actor+IP. `EntityForm` muestra el bloque “Autocompletar
   con Fragrantica”, valida nombre/marca en cliente y, si la acción responde,
   aplica solo los campos devueltos sin borrar los demás, muestra estado
   accesible y enlace a la ficha fuente.
8. **Sin red en CI:** los tests unitarios usan HTML/hits de ejemplo y un test
   de componente simula la Server Action; el e2e verifica presencia,
   descripción y validación previa. La verificación real contra Fragrantica se
   hizo manualmente en local (Khamrah y Club de Nuit Intense Man).

## Consecuencias

- **Positivas:** el admin completa fichas más rápido con datos trazables a una
  fuente concreta; el guardado sigue siendo manual y auditado; los fallos de red
  o de parseo muestran un error claro sin bloquear la carga manual; no hay
  secretos nuevos ni dependencias.
- **Negativas:** depende del HTML y de la búsqueda de Fragrantica.es; un cambio
  de maquetación o de Algolia puede requerir ajustar los selectores. El
  transporte con `curl` puede no estar disponible en todos los entornos
  serverless y Cloudflare podría retar peticiones desde IP de datacenter.
- **Neutrales:** los datos se guardan en las columnas existentes de `products`;
  no se crean tablas nuevas. La descripción de Fragrantica puede incluir texto
  promocional o de marca y debe revisarse antes de publicar.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| `fetch` directo a Fragrantica | Respondió 403 con reto de Cloudflare en local |
| Playwright en runtime | Dev dependency pesada y navegador no garantizado en serverless |
| Hardcodear la clave Algolia | Se invalida/rota y sería un secreto en el repo; se lee del HTML en runtime |
| Usar Gemini u otro modelo para “investigar” | El desarrollador exigió que la información provenga de Fragrantica.es |
| Scraping sin revisión (guardar automático) | Riesgo de datos incorrectos o promocionales; el admin debe confirmar |
| Solo búsqueda Algolia | No aporta notas, familia ni descripción; hace falta la ficha de producto |

## Seguimiento

- [ ] Verificar en Vercel/staging que el transporte a Fragrantica.es funcione
      (disponibilidad de `curl` y comportamiento de Cloudflare desde datacenter);
      si no, definir un proxy/lector permitido o un fallback manual (Q-31).
- [ ] Confirmar que el uso de la fuente cumple los términos de Fragrantica.es y
      las reglas del negocio; no se automatiza más allá de consultas puntuales
      disparadas por un admin autenticado.
- [ ] Añadir un fixture HTML más completo si cambian los selectores y actualizar
      los tests de parseo.
