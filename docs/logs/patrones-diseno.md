# Patrones de diseño y código adoptados

> **Propósito:** que el código y el diseño sean coherentes, legibles y
> predecibles. Si un patrón nuevo se adopta, se documenta acá y se justifica en
> un ADR.

---

## 1. Arquitectura

### Monolito modular

- Una sola app Next.js, con módulos por dominio.
- Sin microservicios ni colas en v1.
- Separación por responsabilidad, no por capa burocrática.

### Estructura de carpetas propuesta

```
src/
├── app/                  Rutas (público, admin, api)
├── components/           UI compartida (sin lógica de negocio)
├── features/
│   ├── catalog/          queries, filtros, componentes
│   ├── cart/             reducer, validación, mensaje
│   ├── products/         schemas, acciones admin
│   ├── taxonomy/         marcas y familias
│   ├── faq/
│   └── auth/
├── db/
│   ├── schema.ts         tablas Drizzle
│   ├── index.ts          cliente
│   └── migrations/
├── lib/                  utilidades puras (slug, money, result)
└── styles/               tokens y globals
```

**Regla:** un componente no importa la DB; una acción no renderiza UI.

## 2. Patrones de código

| Patrón | Uso | Por qué |
| --- | --- | --- |
| Server Components por defecto | Páginas y listados | Menos JS, mejor SEO |
| Server Actions para mutaciones | Admin | Menos endpoints, validación central |
| Route Handlers para API pública | `/api/cart/validate`, health | Contrato explícito y rate limit |
| Zod en los límites | Formularios, env, API | Un solo contrato, errores claros |
| Data access por función | `getPublishedProducts`, `getProductBySlug` | Queries reutilizables y testeables |
| Transacción por caso de uso | Crear/editar/publicar | Consistencia ACID |
| Bloqueo optimista | Edición admin | Evita pisar cambios |
| Errores tipados (`Result`) | Dominio | Sin excepciones para flujo esperado |
| Paginación por cursor | Catálogo | Sin duplicados al cambiar datos |
| Feature flags por env | Analítica/email | Degradación elegante |

### Errores tipados

```ts
type Result<T, E = AppError> =
  | { ok: true; data: T }
  | { ok: false; error: E };
```

Las acciones devuelven `Result`; la UI traduce a mensajes. No se lanzan
excepciones para validaciones esperadas.

### Validación en dos capas

1. Cliente: feedback inmediato (React Hook Form + Zod).
2. Servidor: **siempre** revalida con el mismo schema antes de tocar la DB.

## 3. Patrones de UI

- **Editorial, no dashboard:** tipografía grande, mucho aire, líneas finas
  doradas, fotografía protagonista.
- **Grilla asimétrica:** el catálogo no es una grilla perfecta de 3 columnas
  iguales; alterna tamaños y deja respirar.
- **Product card:** imagen, marca en versalitas, nombre en serif, tipo y familia
  como metadatos, precio discreto, CTA al hover/focus.
- **Filtros:** sidebar en desktop, hoja inferior en móvil; estado en URL.
- **Carrito:** drawer lateral, no página intermedia; resumen siempre visible.
- **CTA WhatsApp:** discreto en desktop, fijo y accesible en móvil.
- **Estados:** vacío con acción, error con reintento, carga con skeleton estable.
- **Motion:** 150–250 ms, `ease-out`, respeta `prefers-reduced-motion`.

## 4. Accesibilidad

- Radix primitives para diálogos, acordeones y selects (comportamiento ARIA
  probado) + estilos propios.
- Foco visible siempre.
- Contraste mínimo AA (el dorado sobre negro se valida).
- Formularios con `label` real, no placeholder como label.
- Errores anunciados con `aria-live`.
- Imágenes con `alt` significativo.

## 5. Anti-patrones prohibidos

| Anti-patrón | Por qué |
| --- | --- |
| Look por defecto de shadcn/ui | Diseño clonado |
| Gradientes violetas / glassmorphism | Estética SaaS genérica |
| Hero con tres cards idénticas | Plantilla |
| `any` en TypeScript | Rompe la seguridad de tipos |
| Lógica de negocio en componentes | Difícil de testear |
| Fetch en cascada cliente | Lento y frágil |
| Estado global para el carrito del servidor | Complejidad innecesaria |
| SQL concatenado | Inyección |
| `localStorage` con datos sensibles | Privacidad |
| Dependencias nuevas sin justificar | Peso y mantenimiento |
| Tests que mockean la DB en integración | Falsos positivos |
| `console.log` en producción | Ruido y fuga de datos |

## 6. Convenciones

- TypeScript `strict`, sin `any` implícito.
- Nombres en inglés en código; textos de UI en español.
- Componentes en PascalCase; funciones en camelCase.
- Un archivo, una responsabilidad.
- Precios siempre en centavos (`price_cents`).
- Fechas en UTC (`timestamptz`); se formatean en la UI.
- Slugs en minúsculas, sin acentos, con guiones.
- Commits convencionales (`feat`, `fix`, `docs`...).

## 7. Cuándo se actualiza este documento

- Se adopta un patrón nuevo (ej. `product_variants` o búsqueda full-text).
- Se descubre un anti-patrón en revisión.
- Cambia la estructura de carpetas.
- Se reemplaza una librería.

Cada cambio se refleja también en el ADR correspondiente.
