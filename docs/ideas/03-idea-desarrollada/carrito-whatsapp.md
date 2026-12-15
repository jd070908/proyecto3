# Carrito y WhatsApp — wiki operativa

- **Propósito:** compra por WhatsApp con validación en servidor.
- **Estado:** pendiente — F5.
- **Bloqueos:** Q-20 (número de WhatsApp y horario) y Q-21 (métodos de pago y
  posible conversión USD/VES). Q-17 (registrar intents) también influye.
- **Diseño acordado:** [ADR-0002](../../adr/0002-checkout-whatsapp.md).

## Alcance planificado

1. Carrito en `localStorage` (solo IDs de variante y cantidades; sin datos
   personales).
2. `POST /api/cart/validate` recalcula precios con la base, verifica publicado/
   activo/stock y devuelve ítems canónicos y total; rate limit con Upstash.
3. Mensaje de WhatsApp armado con la respuesta del servidor
   (`buildCartMessage` ya existe en `src/lib/whatsapp.ts` y está testeado).
4. Drawer accesible, contador, persistencia, estados vacío/error/sin stock y
   CTA fijo en móvil.
5. E2E que intercepta `wa.me` y valida URL/mensaje; unit del reducer y del
   mensaje; integración de validación de precios/stock.

## Variables necesarias

- `NEXT_PUBLIC_WHATSAPP_PHONE` con el número real (Q-20).
- `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` para rate limit.
- Definiciones de pago/envío de Q-21/Q-22 para el texto del mensaje y legales.

## Qué falta decidir antes de empezar

- Q-20, Q-21 y Q-17. Sin esas respuestas no se inventan métodos de pago ni
  mensajes con datos no confirmados.
