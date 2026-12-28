# Backups y recuperación — SESGO PERFUM

- **Estado:** procedimiento definido; activación y credenciales pendientes de
  F7 (Neon/storage del desarrollador). No contiene secretos.
- **Dueño:** desarrollador.
- **Objetivos:** RPO 24 h · RTO 2 h.

## 1. Fuentes de datos

| Dato | Ubicación | Estrategia |
| --- | --- | --- |
| PostgreSQL (catálogo, FAQ, usuarios admin, sesiones, auditoría) | Neon | PITR + backup lógico |
| Imágenes locales demo | Repositorio (`public/img/`) | Git + deploy |
| Imágenes reales y logos subidos | Postgres `bytea` (incluidos en `pnpm db:export-catalog`) | Respaldo JSON local en `backups/` (ignorado por Git) + backup de Neon |
| Imágenes reales F4.1 | UploadThing | A confirmar con el proveedor |
| Secretos | Vercel/proveedores | No se respaldan en el repo; ver [runbook-secretos](runbook-secretos.md) |

## 2. PITR (Neon)

1. En el proyecto de Neon, confirmar que **Point-in-time recovery** está activo
   para la rama de producción y anotar la ventana de retención del plan.
2. Antes de cada migración o deploy, anotar la marca de tiempo UTC de inicio.
3. Para restaurar:
   - crear una rama nueva desde el punto de tiempo deseado (no sobrescribir la
     rama de producción);
   - validar datos y migraciones en la rama restaurada;
   - cambiar `DATABASE_URL` de la app a la rama restaurada o promoverla según
     el procedimiento de Neon;
   - ejecutar smoke tests y confirmar `/api/health`.
4. Si la restauración tarda, mantener la app en modo lectura/rollback según
   [deploy](deploy.md).

### Respaldo portátil del catálogo (local → Neon)

`pnpm db:export-catalog` genera `backups/catalogo-local-<timestamp>.json` con
marcas, familias, productos, variantes, imágenes subidas (base64), logos y FAQs,
sin usuarios, contraseñas, sesiones ni auditoría. El directorio `backups/` está
ignorado por Git. Ese archivo permite reimportar el catálogo con
`pnpm db:import-catalog` (ver
[base-datos.md](base-datos.md#transferencia-del-catálogo-local-a-producción-neon))
o conservarlo como respaldo previo al primer despliegue. No debe subirse al
repo ni compartirse por canales inseguros.

## 3. Backup lógico semanal

- Frecuencia: semanal, fuera de horario pico.
- Formato: `pg_dump` custom (`-Fc`) comprimido y cifrado antes de salir del
  entorno.
- Destino: storage cifrado del desarrollador `[POR CONFIRMAR proveedor/ruta]`.
- Retención: 30 días (rotación automática o manual documentada).
- Nunca commitear dumps ni credenciales; no usar la base de test para backups
  de producción.

Procedimiento de referencia (reemplazar variables desde el gestor de secretos
del entorno, nunca pegarlas en el repo):

```bash
# Pseudocomando: definir DATABASE_URL_PROD y DESTINATION en el entorno seguro
pg_dump "$DATABASE_URL_PROD" -Fc -Z 6 -f sesgo-perfum-$(date -u +%Y%m%d).dump
age -r "$BACKUP_RECIPIENT" -o sesgo-perfum-$(date -u +%Y%m%d).dump.age \
  sesgo-perfum-$(date -u +%Y%m%d).dump
# Subir el archivo cifrado al storage definido y borrar el temporal local
```

- [ ] Programación semanal configurada `[POR CONFIRMAR]`.
- [ ] Storage cifrado y credenciales de backup `[POR CONFIRMAR]`.
- [ ] Retención de 30 días verificada.

## 4. Prueba de restauración (trimestral)

1. Restaurar el último backup cifrado en una base/rama **temporal** de staging
   o test.
2. Verificar conteos de tablas principales (`products`, `product_variants`,
   `faqs`, `user`) y que el catálogo público cargue.
3. Ejecutar `pnpm db:migrate` si corresponde y smoke tests de
   [deploy](deploy.md).
4. Registrar fecha, duración, resultado y problemas en este documento.
5. Destruir la base temporal al terminar.

- [ ] Primera prueba de restauración realizada `[POR CONFIRMAR]`.
- [ ] Última fecha de prueba: `[POR CONFIRMAR]`.

## 5. Notas de seguridad

- Los backups contienen datos de negocio y sesiones/admin: tratar como
  confidenciales, cifrados en reposo y con acceso mínimo.
- No restaurar backups de producción en local sin anonimizar datos personales.
- Los archivos de dump no deben quedar en `public/`, en el repo ni en logs.
