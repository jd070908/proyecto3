# Carrito y WhatsApp — wiki operativa

- **Propósito:** compra por WhatsApp con validación en servidor.
- **Estado:** F5 completada; número demo y métodos de pago confirmados en F6.
- **Fuentes:** [f5-carrito-whatsapp.md](../../features/f5-carrito-whatsapp.md),
  [f6-legal-faq-analytics.md](../../features/f6-legal-faq-analytics.md),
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
   cantidades +/-, quitar, vaciar, total, estado vacío/error/carga, botón
   “Comprar por WhatsApp” y nota de métodos de pago (**Pago Móvil, Binance y
   Divisa**; datos y tasa se confirman por WhatsApp). El foco queda atrapado,
   Escape/backdrop cierran y el foco vuelve al botón que abrió.
4. **`POST /api/cart/validate`:** Zod valida el body, el rate limit se aplica
   antes del parseo y el servidor recalcula con la base:
   - producto `published`, variante activa y precio > 0;
   - stock > 0 y cantidad ≤ stock (sin devolver la cantidad exacta);
   - imagen principal, nombre, marca, tamaño y precio canónicos;
   - total en centavos y URL `wa.me` armada con `buildCartMessage` +
     `buildWhatsAppUrl` solo si no hay rechazos y el número es válido.
5. **Rechazos:** `unavailable`, `out_of_stock` o `insufficient_stock` (sin
   exponer stock exacto). El ítem rechazado se muestra aparte con “Quitar” y
   bloquea el checkout.
6. **WhatsApp:** el enlace abre `wa.me/<número>?text=...` con ítems, total y URL
   del sitio. Si no hay número configurado (`NEXT_PUBLIC_WHATSAPP_PHONE`), el
   checkout se deshabilita y se ofrece `/contacto`. El mensaje no incluye
   métodos de pago.

## Variables y operación

- `NEXT_PUBLIC_WHATSAPP_PHONE`: número público en build/runtime de producción.
  Contacto actual: `04227804040` → `584227804040`; CI/Playwright usan el mismo
  valor. Se inlinea en build.
- `NEXT_PUBLIC_CONTACT_EMAIL`: correo público de contacto
  (`sesgostore@gmail.com`) que se muestra en contacto, footer y legales.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`: rate limit compartido en
  producción/staging; si faltan se usa límite en memoria por instancia.
- Límite de `/api/cart/validate`: 30 requests/60 s por IP hasheada (SHA-256).
- Registro de intención de compra (Q-17): `cart_validated` en la validación de
  carrito y `whatsapp_click` en `POST /api/intents/whatsapp-click` (30/60 s);
  sin datos personales, retención 90 días.
- `GET /api/health`: chequeo de base para smoke tests/monitoreo.

## Tests

- `src/lib/cart/storage.test.ts` (localStorage, saneamiento, límites).
- `src/lib/cart/validate.integration.test.ts` (DB real, rechazos, total, URL).
- `src/lib/intents/schema.test.ts`, `intents.integration.test.ts` (intents y retención).
- `src/lib/api/rate-limit.test.ts` (entorno lógico, memoria, hash/IP).
- `e2e/cart.spec.ts` (flujo completo, persistencia, stock, nota de pagos, axe).
- `e2e/api.spec.ts` (health, contrato de errores, headers, ítems canónicos, intents).
- `src/lib/whatsapp.test.ts` (mensaje/URL/encoding).

## Pendientes

- Q-20: horario de atención y confirmación del número definitivo.
- Q-22: courier, costos y retiro (se confirman por WhatsApp).
- Q-17: implementado; el panel admin de métricas de intents queda como mejora
  futura de UI si se decide.
- Q-21: métodos confirmados; si se decide publicar cuentas/credenciales o una
  tasa fija, actualizar contacto, carrito, FAQ y legales.
- F6/F7: CSP completa con nonce, Sentry y Upstash en producción.
