# Feature F5 — Carrito, validación y checkout por WhatsApp

- **Fase:** F5
- **Estado:** completada
- **Fecha:** 2026-12-14
- **Rama:** `feat/f5-carrito-whatsapp`

## Resultado observable

Un visitante agrega variantes al carrito desde la ficha, ajusta cantidades o
quita ítems desde un drawer accesible, conserva el carrito al recargar y, al
pulsar «Comprar por WhatsApp», el servidor revalida precios, publicación y
stock antes de abrir `wa.me` con un mensaje canónico.

## Actor

Visitante (sin sesión).

## Criterios de aceptación

- **RF-11** — Agregar una variante con stock suma el contador y el carrito
  muestra nombre, tamaño, precio y subtotal.
- **RF-12** — Cambiar cantidad o quitar recalcula el total y no permite superar
  el stock; cantidades inválidas se rechazan.
- **RF-13** — El carrito se conserva al recargar la página (`localStorage`, solo
  IDs de variante y cantidades).
- **RF-14** — `POST /api/cart/validate` recalcula precios con la base, verifica
  que el producto esté publicado y la variante activa, y rechaza ítems no
  disponibles o sin stock suficiente.
- **RF-15** — El mensaje de WhatsApp se arma con la respuesta validada del
  servidor (ítems canónicos, total y URL del sitio) y abre `wa.me`.
- **RF-16** — Cualquier página pública tiene acceso directo a WhatsApp o a
  contacto si el número no está configurado.
- **RF-17** — Con el carrito vacío el checkout está deshabilitado y se sugiere
  volver al catálogo.
- **RF-38** — El tamaño elegido en la ficha es el que se agrega al carrito.

## No objetivos de F5

- Pagos online, órdenes persistidas o reserva de stock.
- Registro de `order_intents` (Q-17 se implementó posteriormente el
  2026-12-15: `cart_validated` en servidor y `whatsapp_click` desde el drawer,
  sin datos personales).
- Métodos de pago o conversión USD/VES en el mensaje (en F6 se muestran los
  métodos confirmados en contacto, carrito y legales; los datos y la tasa se
  confirman por WhatsApp).
- Descuentos, cupones o envío calculado.

## Diseño de test

| Nivel | Test | Qué prueba |
| --- | --- | --- |
| Unit | `src/lib/cart/storage.test.ts` | Parseo/saneamiento de `localStorage`, agregar, actualizar, quitar, contar |
| Unit | `src/lib/api/rate-limit.test.ts` | Límite en memoria, ventana y fallback por clave |
| Integración | `src/lib/cart/validate.integration.test.ts` | Precio desde DB, publicados/activos, stock insuficiente sin exponer cantidad, total y URL WhatsApp |
| E2E | `e2e/cart.spec.ts` | Agregar, persistir, editar, quitar, vacío, validación, checkout `wa.me` y axe |
| E2E | `e2e/api.spec.ts` | `/api/health`, contrato de error 400/404 y `no-store` de `/api/cart/validate` |
| E2E | `e2e/product.spec.ts` | CTA de ficha agrega al carrito; sin stock deshabilitado |

## Casos borde

- `localStorage` corrupto o con cantidades inválidas → se ignora/sanea.
- Producto despublicado o variante inactiva con el carrito abierto → validación
  devuelve rechazo y bloquea checkout.
- Cantidad mayor al stock → mensaje genérico sin revelar el stock exacto.
- API caída o lenta → estado de error con reintento y checkout bloqueado.
- Número de WhatsApp no configurado → CTA de checkout deshabilitado y enlace a
  contacto.
- Rate limit excedido → 429 con `Retry-After` y mensaje claro.

## Evidencia

- [x] `pnpm format:check`
- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (57 tests)
- [x] `pnpm test:integration` (42 tests)
- [x] `pnpm build` (`/api/cart/validate` y `/api/health` dinámicos)
- [x] `pnpm test:e2e` contra build de producción (29 tests, incluidos carrito, API y axe)
- [x] axe en ficha con drawer y carrito abierto
