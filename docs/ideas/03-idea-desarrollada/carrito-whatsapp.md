# Carrito y WhatsApp — wiki operativa

- **Propósito:** compra por WhatsApp con validación en servidor.
- **Estado:** F5 completada; datos reales de número/pago pendientes de confirmar.
- **Fuentes:** [f5-carrito-whatsapp.md](../../features/f5-carrito-whatsapp.md),
  [ADR-0002](../../adr/0002-checkout-whatsapp.md),
  [ADR-0006](../../adr/0006-api-entornos-y-validacion-carrito.md),
  [API](../../operaciones/api.md).

## Cómo funciona

1. **Ficha:** el visitante elige variante; “Agregar al carrito” guarda
   `{ variantId: 1 }` en el estado global y abre el drawer.
2. **`localStorage`:** clave `sesgo-perfum:cart:v1`; solo IDs de variante y
   cantidades (1–99, máximo 50 ítems). Datos corruptos se sanean/descartan.
   Nunca se guardan precios ni nombres.
3. **Drawer (`<dialog>` nativo):** muestra ítems canónicos desde la API,
   cantidades +/-, quitar, vaciar, total, estado vacío/error/carga y botón
   “Comprar por WhatsApp”. El foco queda atrapado, Escape/backdrop cierran y el
   foco vuelve al botón que abrió.
4. **`POST /api/cart/validate`:** Zod valida el body, el rate limit se aplica
   antes del parseo y el servidor recalcula con la base:
   - producto `published`, variante activa y precio > 0;
   - stock > 0 y cantidad ≤ stock (sin devolver la cantidad exacta);
   - imagen principal, nombre, marca, tamaño y precio canónicos;
   - total en centavos y URL `wa.me` armada con `buildCartMessage` +
     `buildWhatsAppUrl` solo si no hay rechazos y el número es válido.
5. **Rechazos:** `unavailable` (“Producto no disponible.”), `out_of_stock`
   (“Sin stock.”) o `insufficient_stock` (“No hay stock suficiente para la
   cantidad solicitada.”). El ítem rechazado se muestra aparte con “Quitar” y
   bloquea el checkout; el drawer nunca ofrece comprar con datos inválidos.
6. **WhatsApp:** el enlace abre `wa.me/<número>?text=...` con ítems, total y URL
   del sitio. Si no hay número configurado (`NEXT_PUBLIC_WHATSAPP_PHONE`), el
   checkout se deshabilita y se ofrece `/contacto`.

## Variables y operación

- `NEXT_PUBLIC_WHATSAPP_PHONE`: número real en build/runtime de producción
  (Q-20 pendiente). En e2e se usa `584120000000` solo como prueba.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`: rate limit compartido en
  producción/staging; si faltan se usa límite en memoria por instancia.
- Límite de `/api/cart/validate`: 30 requests/60 s por IP hasheada (SHA-256).
- `GET /api/health`: chequeo de base para smoke tests/monitoreo.

## Tests

- `src/lib/cart/storage.test.ts` (localStorage, saneamiento, límites).
- `src/lib/cart/validate.integration.test.ts` (DB real, rechazos, total, URL).
- `src/lib/api/rate-limit.test.ts` (entorno lógico, memoria, hash/IP).
- `e2e/cart.spec.ts` (flujo completo, persistencia, stock, axe).
- `e2e/api.spec.ts` (health, contrato de errores, headers, ítems canónicos).
- `src/lib/whatsapp.test.ts` (mensaje/URL/encoding).

## Pendiente al confirmar negocio

- Q-20: número real y horario de atención.
- Q-21: métodos de pago y posible conversión USD/VES (afecta FAQ/legales y
  eventual texto del mensaje; la mecánica actual no los inventa).
- Q-17: intents de compra (no implementado).
- F6: rate limit de login/contacto con Upstash y CSP completa.
