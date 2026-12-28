# ADR-0002 — Checkout por WhatsApp con validación server-side

- **Estado:** aceptado (2026-12-13)
- **Fecha:** 2026-12-13
- **Decisores:** desarrollador + IA

## Contexto

El negocio cierra ventas por WhatsApp. No se quiere una pasarela de pago en v1,
pero el total y la disponibilidad no pueden confiarse al cliente: el carrito vive
en `localStorage` y es manipulable. Además, el stock cambia y un producto puede
despublicarse mientras el usuario navega.

## Decisión

1. El carrito se guarda en `localStorage` (solo IDs, variante y cantidad).
2. Antes de abrir WhatsApp, el cliente llama a `POST /api/cart/validate` con los
   IDs y cantidades.
3. El servidor:
   - Recalcula precios con la base.
   - Verifica que el producto esté publicado y la variante activa.
   - Verifica stock (informativo; no reserva).
   - Devuelve ítems canónicos, subtotal y total.
4. El mensaje de WhatsApp se arma con la respuesta del servidor, no con el
   estado local.
5. El endpoint tiene rate limit y no requiere sesión.
6. Opcional (Q-17): se registra un `order_intent` sin datos personales para medir
   conversión.

## Consecuencias

**Positivas**

- El total mostrado en WhatsApp es el vigente.
- Se evita manipulación trivial de precios.
- No se agrega complejidad de pagos, órdenes ni conciliación.
- El negocio confirma stock y pago manualmente.

**Negativas**

- El stock no se reserva; dos personas podrían consultar la última unidad.
- No hay estado de pedido ni historial automático.
- Depende de que el negocio responda por WhatsApp.

**Neutrales**

- Si más adelante se agrega pago online, este endpoint se reutiliza para crear
  la orden.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| Link `wa.me` armado 100 % en cliente | Precios manipulables y desactualizados |
| Pasarela de pago en v1 | Fuera de alcance y complejidad legal/fiscal |
| WhatsApp Cloud API | Requiere cuenta business, webhooks y costos; v2 |
| Guardar órdenes en DB en v1 | No hay pago ni fulfillment automático; sobreingeniería |

## Seguimiento

- [ ] Definir formato exacto del mensaje (F5).
- [ ] Implementar rate limit.
- [ ] Test E2E que intercepta `wa.me`.
- [ ] Decidir Q-17 (registrar intents).
