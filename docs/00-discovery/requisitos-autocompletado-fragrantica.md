# Requisitos — Autocompletado de perfumes desde Fragrantica.es

- **Fecha:** 2026-12-27
- **Estado:** implementado en `feat/admin-fragrantica-autocomplete-brand-logo`.
- **Alcance:** botón de investigación en los formularios de alta y edición de
  producto que consulta `fragrantica.es`, extrae datos factuales y completa
  campos del formulario sin guardar automáticamente.
- **ADR:** [ADR-0010](../adr/0010-autocompletado-fragrantica.md).
- **Relacionados:** [plan-funcional.md](plan-funcional.md),
  [seguridad](../operaciones/seguridad.md),
  [admin.md](../ideas/03-idea-desarrollada/admin.md).

## Resultado observable

En `/admin/productos/nuevo` y `/admin/productos/[id]`, después de escribir el
nombre del perfume y elegir una marca, el administrador pulsa **Investigar
datos**. El servidor consulta Fragrantica.es, devuelve nombre, familia mapeada,
género, concentración (si consta), notas de salida/corazón/fondo y descripción,
y el formulario los aplica mostrando un mensaje de revisión y el enlace a la
ficha fuente. Si falta nombre/marca, hay error de red o no hay coincidencia, se
muestra un error accesible sin borrar lo ya escrito. El guardado solo ocurre al
enviar el formulario.

## Requisitos

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| AF-01 | Punto de entrada en admin | Los formularios de producto muestran el bloque “Autocompletar con Fragrantica” con texto de ayuda y botón `Investigar datos`; el botón se deshabilita mientras investiga y el resultado aparece con `role="status"`/`role="alert"` y `aria-live`. |
| AF-02 | Validación y autorización | La acción exige `requireAdminUser()`, valida con Zod `name` (2–120) y `brandId` UUID, comprueba que la marca exista y aplica rate limit de 15/min por actor+IP. El cliente avisa antes de llamar si falta nombre o marca. |
| AF-03 | Fuente y transporte | Solo se consulta `https://www.fragrantica.es`: `/buscar/` para obtener app id/clave Algolia del HTML, el índice Algolia de perfumes para localizar la ficha y la página `/perfume/<slug>-<id>.html` validada. Se intenta `fetch` y, ante 403/reto de Cloudflare, se usa `curl` del sistema con argumentos fijos, sin shell y con timeout. No se hardcodean claves. |
| AF-04 | Extracción factual | Se extraen nombre, marca, familia olfativa, género (`femenino`/`masculino`/`unisex`), concentración explícita (`edc`/`edt`/`edp`/`parfum`/`extrait`), notas por nivel (máximo 20 por nivel, únicas) y descripción de hasta 2000 caracteres con su URL de origen. No se extraen reseñas, votos ni imágenes. |
| AF-05 | Mapeo y aplicación segura | La familia se mapea a las familias cargadas por nombre/slug o reglas por palabras clave; si no hay coincidencia se informa la familia sugerida sin pisar la selección. Solo se aplican los campos devueltos con valor; no se borran los demás ni se modifica la marca. |
| AF-06 | Pruebas | Tests unitarios de parseo (descripción, notas, género, concentración, familia), elección de coincidencia, configuración Algolia y mapeo de familias; test de componente de aplicación de campos y validación; e2e de presencia del bloque y aviso de campos faltantes. Sin llamadas de red en CI. |
| AF-07 | Documentación | ADR, requisitos, feature, bitácora, seguridad, plan y AGENTS actualizados; se documenta la dependencia externa y la verificación pendiente en Vercel (Q-31). |

## No objetivos

- Crear o modificar productos automáticamente sin confirmación del admin.
- Sustituir Fragrantica.es por datos generados por IA.
- Scraping masivo, descarga de imágenes o copia de reseñas.
- Garantizar disponibilidad de Fragrantica.es ni de Cloudflare en todos los
  entornos.
