# ADR-0005 — Ajustes de arquitectura tras F3 y F4

- **Estado:** aceptado (2026-12-14)
- **Fecha:** 2026-12-14
- **Decisores:** desarrollador + IA

## Contexto

La revisión de la arquitectura construida en F1–F3 y la implementación de F4
dejaron a la vista diferencias entre el diseño inicial y el código real, además
de dos problemas que afectaban el arranque y las pruebas de producción:

- El modelo y los patrones mencionaban tablas `admin_users`/`sessions` y
  carpetas `src/features/*` que no existen: Better Auth usa `user`, `session`,
  `account` y `verification`, y el código vive en `src/lib/admin`,
  `src/lib/catalog` y `src/components/*`.
- El diseño mencionaba Radix y React Hook Form, pero no están instalados; los
  formularios usan Server Actions + `useActionState` y los componentes son
  propios.
- `src/lib/env.server.ts` validaba `SEED_ADMIN_*` en cada request/build. Un
  valor corto en `.env.local` tumbaba la app y el build aunque el seed no se
  usara.
- El build de las rutas públicas consulta la base (sitemap y
  `generateStaticParams`), pero CI construía antes de migrar en el job de e2e.
- El rate limit por defecto de Better Auth en producción (3 intentos de login
  cada 10 s) hacía fallar los e2e de admin ejecutados en paralelo.

## Decisión

1. **Estructura real documentada:** `src/lib/admin` para mutaciones/consultas
   del panel, `src/lib/catalog` para el dominio público, `src/components/admin`
   y `src/components/catalog` para UI, y `src/components/seo` para JSON-LD.
2. **Formularios y UI:** se mantienen Server Actions + `useActionState` + Zod,
   sin agregar dependencias de formularios ni de primitivas Radix. Se incorporará
   Radix solo si un componente lo justifica en una fase posterior.
3. **Variables de seed separadas del runtime:** `env.server.ts` valida solo
   variables de ejecución (`DATABASE_URL`, `BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL`). `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` se validan
   únicamente dentro de `pnpm db:seed` con Zod (contraseña ≥ 10 caracteres).
4. **CI y build:** ambos jobs ejecutan `pnpm db:migrate` antes de `pnpm build`.
   El build local y de Vercel requiere migraciones aplicadas; no requiere seed.
5. **Rate limit de e2e:** Playwright inicia el servidor con
   `AUTH_E2E_DISABLE_RATE_LIMIT=1`, que desactiva el límite de Better Auth solo
   en esa ejecución. En producción queda el límite por defecto (3 login/10 s).
6. **Datos de prueba e2e:** los tests crean su propia taxonomía y productos con
   sufijos únicos directamente en la base y limpian al finalizar; no dependen
   del seed ni de datos reales.

## Consecuencias

- **Positivas:** la documentación refleja la implementación real; la app no
  falla por variables de seed; CI reproduce el orden real de despliegue; los e2e
  no compiten con el rate limit de seguridad.
- **Negativas:** el build está acoplado a que la base tenga migraciones; el
  Proxy agrega una consulta por ficha; desactivar el rate limit en e2e requiere
  recordar que es solo entorno de prueba.
- **Neutrales:** no se agregaron dependencias nuevas en F4; los componentes
  siguen siendo propios y accesibles.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Mantener `SEED_ADMIN_*` en `env.server.ts` | Acopla el runtime a variables exclusivas del seed y rompe build/dev |
| Subir máximo de rate limit global en producción | Debilita la seguridad solo para acomodar tests |
| Crear un endpoint de revalidación para e2e | Superficie extra de seguridad sin necesidad real |
| Sumar React Hook Form/Radix ahora | Dependencias no justificadas; YAGNI |

## Seguimiento

- [x] Actualizar documentación, ADRs y bitácora.
- [x] Migrar CI antes del build.
- [ ] Evaluar Radix/otras dependencias solo cuando un componente lo requiera.
- [ ] F4.1: UploadThing y hosts de imagen permitidos.
