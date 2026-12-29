# Legal, FAQ pública, analítica y headers — wiki operativa

- **Propósito:** páginas legales, FAQ desde la base, contacto, analítica sin
  cookies y headers de seguridad.
- **Estado:** F6 funcional completada (2026-12-15); quedan configuraciones no
  bloqueantes.
- **Fuentes:** [requerimientos](../../00-discovery/requerimientos-sesgo-perfum.md),
  [preguntas abiertas](../../00-discovery/preguntas-abiertas.md),
  [f6-legal-faq-analytics.md](../../features/f6-legal-faq-analytics.md).

## Implementado

- **Legales informativos** en `/legal/privacidad`, `/legal/cookies`,
  `/legal/terminos` y `/legal/envios`, con `src/lib/legal.ts` y `LegalPage`.
  - Sin aviso de “documento en preparación”.
  - Sin razón social, RIF, dirección ni jurisdicción fiscal por decisión del
    negocio (Q-09/Q-23, 2026-12-15); `noindex` se mantiene.
  - Privacidad/cookies describen el sitio real: sin cuentas de clientes,
    carrito en `localStorage`, pedidos por WhatsApp, Umami sin cookies y
    cookies técnicas solo del panel admin.
  - Términos incluye precios USD, disponibilidad sujeta a confirmación y pagos:
    **Pago Móvil, Binance y Divisa**; datos y tasa aplicable por WhatsApp.
  - Envíos/devoluciones evita inventar courier, costos o plazos: se confirman
    por WhatsApp.
  - Cada página incluye enlace de contacto por WhatsApp y fecha de actualización.
- **`/faq` pública:** lee `faqs` publicadas ordenadas en cada request detrás de
  `<Suspense>`, con `<details>/<summary>` accesible, estados vacío/error/carga y
  JSON-LD `FAQPage`.
- **`/contacto`:** número de contacto `04227804040` normalizado como
  `584227804040`, correo público `sesgostore@gmail.com`, bloque de pagos y
  horario marcado como pendiente (sin inventar).
- **Pagos:** constante `src/lib/payments.ts` (`Pago Móvil, Binance y Divisa`)
  usada en contacto, carrito, términos y FAQ del seed. No se publican cuentas,
  credenciales ni tasa fija.
- **Analítica:** Umami condicional por `NEXT_PUBLIC_UMAMI_WEBSITE_ID` y
  `NEXT_PUBLIC_UMAMI_SRC`; sin website ID no carga script.
- **Headers:** `nosniff`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`, `frame-ancestors 'none'`, sin `X-Powered-By`; HSTS solo
  en producción de Vercel.
- **JSON-LD:** `Organization` en home, `Product`/`Offer`/`BreadcrumbList` en
  ficha y `FAQPage` en `/faq`.

## Pendientes no bloqueantes

- **Q-15:** tienda física / `LocalBusiness` (no se usa).
- **Q-16:** confirmar analítica Umami sin banner y cargar website ID real.
- **Q-20:** horario de atención y confirmación del número definitivo.
- **Q-22:** courier, costos y retiro; los legales ya remiten a WhatsApp.
- **CSP completa con nonce** y Sentry real (requiere DSN/cuenta).
- **Revisión legal profesional** recomendada antes de escalar; los textos son
  informativos.
- **F4.1:** subida real de imágenes a UploadThing.
- **F7:** staging, ZAP baseline, UAT y release (dominio Q-10/credenciales);
  Lighthouse CI y runbooks ya están listos.
