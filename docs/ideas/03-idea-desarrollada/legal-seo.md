# Legal, FAQ pública, analítica y headers — wiki operativa

- **Propósito:** páginas legales, FAQ desde la base, contacto, analítica sin
  cookies y headers de seguridad.
- **Estado:** parcial — F6.
- **Fuentes:** [requerimientos](../../00-discovery/requerimientos-sesgo-perfum.md),
  [preguntas abiertas](../../00-discovery/preguntas-abiertas.md).

## Implementado hasta F4

- Cuatro páginas legales en `/legal/privacidad`, `/legal/cookies`,
  `/legal/terminos` y `/legal/envios` con contenido **borrador** y `noindex`.
- `/faq` y `/contacto` existen como placeholders informativos (noindex); el
  admin ya gestiona FAQ en `/admin/faq`.
- Metadata por página con canónica, OG/Twitter, sitemap y robots.
- JSON-LD: `Organization` en home, `Product`/`Offer`/`BreadcrumbList` en ficha.
- `src/lib/legal.ts` centraliza títulos/intro/secciones de legales.
- Headers básicos en `next.config.ts` (F5): `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`,
  `Content-Security-Policy: frame-ancestors 'none'` y sin `X-Powered-By`.
- `GET /api/health` y contrato API documentados en
  [api.md](../../operaciones/api.md).

## Pendiente F6

### Bloqueantes de negocio

- **Q-09:** datos legales/fiscales (razón social, RIF, dirección, jurisdicción).
- **Q-15:** tienda física / `LocalBusiness`.
- **Q-16:** analítica Umami sin cookies y aviso en privacidad.
- **Q-22:** courier, cobertura, costos y retiro.
- **Q-23:** impuestos/facturación/IVA.
- **Q-27:** datos de negocio para SEO local (teléfono, ciudad, horario, redes).
- **Q-21:** métodos de pago y conversión (afecta legales/FAQ).

### Trabajo técnico previsto

- `/faq` pública consumiendo `faqs` publicadas ordenadas, con acordeón
  accesible y JSON-LD `FAQPage`; invalidación con `updateTag` ya en acciones.
- Legal definitivo con contenidos revisados y datos reales; quitar `noindex`
  cuando corresponda.
- Contacto: formulario/rate limit o derivación clara a WhatsApp según decisión.
- Analítica Umami sin cookies (script condicional por env) y Sentry.
- Headers de seguridad completos: CSP con nonce, HSTS y tests de headers
  (los básicos ya están en F5).
- Rate limit de contacto con Upstash; el de carrito ya está implementado
  (Upstash REST opcional + fallback memoria).
- Lighthouse en home/catálogo/ficha/FAQ y presupuestos de performance.
