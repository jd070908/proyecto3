# Panel de administración — wiki operativa

- **Propósito:** cómo se usa y mantiene `/admin`.
- **Alcance:** F3 (CRUD, roles, auditoría); subida real de imágenes JPG en F4.1,
  isotipo de marca y autocompletado de perfumes desde Fragrantica.es.
- **Fuentes:** [f3-admin-crud.md](../../features/f3-admin-crud.md),
  [f4-1-subida-imagenes-jpg.md](../../features/f4-1-subida-imagenes-jpg.md),
  [admin-isotipo-marca.md](../../features/admin-isotipo-marca.md),
  [admin-autocompletado-fragrantica.md](../../features/admin-autocompletado-fragrantica.md).

## Acceso

1. `pnpm db:seed` crea el owner si `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`
   (≥ 10 caracteres) son válidos.
2. Entrar a `/admin/login` e iniciar sesión con email + contraseña.
3. Sin sesión, sesión inactiva o rol distinto de `owner`/`admin`, el layout y
   cada Server Action redirigen al login. Ocultar enlaces no es seguridad.
4. `/admin` y todas sus rutas llevan `noindex, nofollow`.

## Rutas

| Ruta | Uso |
| --- | --- |
| `/admin` | Dashboard con métricas de productos/brands/familias/faqs |
| `/admin/productos` | Listado + acceso a “Nuevo producto” |
| `/admin/productos/nuevo` | Alta como borrador con variante inicial + imagen placeholder; incluye “Investigar datos” con Fragrantica.es |
| `/admin/productos/[id]` | Editar datos, investigar con Fragrantica.es, publicar/despublicar/archivar, variantes, imágenes y borrado definitivo |
| `/admin/marcas` y `/admin/marcas/[id]` | CRUD de marcas con subida de isotipo (PNG/WebP/JPG ≤ 2 MB) o URL manual; preview del isotipo en edición |
| `/admin/familias` y `/admin/familias/[id]` | CRUD de familias olfativas |
| `/admin/faq` y `/admin/faq/[id]` | CRUD de FAQ con orden y publicación/ocultamiento |

## Reglas de operación

- **Alta de producto:** siempre nace `draft`, con exactamente una variante
  inicial y una imagen principal placeholder
  (`/img/products/placeholder.jpg`, alt `Imagen de referencia de {nombre}`).
- **Publicar:** exige al menos una imagen y una variante activa con
  `priceCents > 0`. Se puede publicar desde borrador o archivado.
- **Archivar:** conserva `publishedAt` y el historial; retira del público.
- **Borrar producto:** solo con el slug exacto; borra variantes e imágenes en
  cascada y registra auditoría.
- **Variantes:** precio en USD con hasta 2 decimales (se guarda en centavos),
  stock entero ≥ 0, SKU único, un tamaño por producto; siempre queda ≥ 1
  variante.
- **Imágenes:** JPG/JPEG subido directamente (≤ 5 MB, se comprime/redimensiona a
  1600×2000 y se sirve por `/api/media/[id]`), o URL manual/interna como opción
  avanzada; `alt` obligatorio, orden y principal única (F4.1/ADR-0008).
- **Isotipo de marca:** se sube PNG, WebP o JPG (≤ 2 MB); el servidor lo
  convierte a WebP ≤ 512×512 con transparencia y lo sirve por
  `/api/brand-logo/[id]`. Si hay archivo, tiene prioridad sobre la URL manual;
  sin archivo se conserva la URL. La edición muestra preview (ADR-0009).
- **Autocompletado de perfume:** con nombre + marca, “Investigar datos” consulta
  Fragrantica.es y aplica notas, familia mapeada, género, concentración (si
  consta) y descripción; el admin revisa y guarda manualmente. No borra campos
  no devueltos ni guarda automáticamente; muestra enlace a la ficha fuente
  (ADR-0010). Rate limit 15/min por actor+IP.
- **Marcas/familias/FAQ:** `ELIMINAR` para confirmar; una marca/familia con
  productos no se puede borrar (`ON DELETE RESTRICT`).
- **Conflictos:** si otro admin cambió el producto/variante (versión distinta)
  se muestra un conflicto y hay que recargar. Las mutaciones bloquean la fila y
  actualizan condicionalmente.
- **Auditoría:** cada acción registra actor, acción, entidad, diff sin datos
  sensibles en `audit_log`; se puede consultar con SQL/Studio.

## Código relevante

- Rutas/Server Actions: `src/app/admin/(protected)/**/actions.ts`.
- Dominio: `src/lib/admin/{products,brands,families,faqs,queries,schemas,errors,audit,guard,access}.ts`.
- Imágenes/isotipos y datos: `src/lib/admin/{image-upload,brand-logo-upload,fragrantica}.ts`;
  rutas `src/app/api/media/[id]/route.ts` y `src/app/api/brand-logo/[id]/route.ts`.
- UI: `src/components/admin/{entity-form,action-form,delete-form,image-upload-form}.tsx`.
- Tests: `src/lib/admin/*.test.ts`, `src/lib/admin/admin.integration.test.ts`,
  `e2e/admin.spec.ts`, `e2e/admin-crud.spec.ts`.

## Pendientes de esta área

- UploadThing/CDN sigue siendo opcional si se aporta `UPLOADTHING_TOKEN`
  (F4.1 opera con Postgres + `sharp`); confirmar tamaño/formatos de isotipo y
  verificar Fragrantica.es en Vercel (Q-31).
- Gestión de administradores desde UI (RF-39, Could) y 2FA (Q-04).
- Búsqueda/paginación del listado admin cuando el catálogo crezca.
- Mejorar mensaje de login para distinguir rate limit/errores del servidor de
  credenciales inválidas (ver ERR-026).
