# UI/UX y herramientas de diseño — Nano Banana 3 + Google Stitch

- **Estado:** pendiente de iniciar la pasada de UI; instrucción explícita del
  desarrollador (2026-12-15).
- **Dueño:** desarrollador + agente.
- **Relacionados:** [plan funcional](../00-discovery/plan-funcional.md),
  [diseño y patrones](../logs/patrones-diseno.md), [testing](testing.md).

## 1. Instrucción del desarrollador

Cuando se aborde el apartado de UI/frontend, trabajar con:

- **Nano Banana 3:** generación/edición de imágenes para assets visuales de
  apoyo (texturas, fondos, composiciones, OG, placeholders estéticos).
- **Google Stitch:** exploración y prototipado de pantallas/referencias de UI
  para adaptar la identidad editorial de SESGO PERFUM.

> **Aviso de alcance:** todavía no se inició la pasada de UI. Antes de tocar
> pantallas o componentes visuales se avisa al desarrollador. El entorno del
> agente no tiene una integración automática con Google Stitch; se coordinará
> acceso/export de Stitch y el modelo exacto de Nano Banana 3 (`Q-29`,
> `[POR CONFIRMAR]`). Si no hay acceso directo, el desarrollador puede aportar
> exports/archivos y el agente implementa el resultado en el código.

## 2. Identidad y restricciones de diseño

- Paleta y tokens existentes: negro/`ink`, `surface`, `gold`, `ivory`, `muted`,
  `line`; no inventar colores sueltos.
- Tipografía: **Fraunces** (display) + **Manrope** (texto), vía `next/font`.
- Estilo editorial, asimétrico, con aire; evitar look de plantilla, gradientes
  violetas, tres cards iguales, iconos sin criterio, sombras difusas y bordes
  redondeados grandes.
- Mobile-first, contraste AA, foco visible, navegación por teclado,
  `prefers-reduced-motion`.
- Cada pantalla se revisa contra el logo y la home antes de considerarla lista.
- Textos en español neutro con tratamiento de tú; no inventar precios, stock,
  horarios, courier, métodos de pago ni datos fiscales.

## 3. Flujo propuesto con Stitch y Nano Banana 3

1. **Brief por pantalla:** objetivo, actor, estados (vacío/carga/error), datos
   reales disponibles y límites de negocio. Pantallas candidatas: home,
   catálogo, ficha, carrito/drawer, FAQ, contacto, legales, login y panel admin.
2. **Exploración con Google Stitch:** generar referencias visuales/wireframes
   de baja y media fidelidad; guardar enlaces/export en la documentación de la
   iteración. Stitch es referencia de diseño: la implementación final se hace
   con React/Tailwind y componentes propios, sin pegar código no revisado.
3. **Assets con Nano Banana 3:** generar solo assets de apoyo (texturas,
   patrones, fondos, composiciones OG/placeholder). No reemplazar fotos reales
   de productos por imágenes generadas que parezcan un producto real sin
   aprobación explícita; las fotos reales las aporta el negocio.
4. **Integración:** guardar assets optimizados en `public/img/ui/` (o carpeta
   temática), en formatos AVIF/WebP y tamaños acordes; sin EXIF ni datos
   personales; los SVG propios pueden vivir en el código si son controlados.
   Respetar `next/image`, `sizes`, `alt` obligatorio y presupuesto de peso/LCP.
5. **Validación:** axe sin violaciones críticas/serias, navegación por teclado,
   responsive móvil/desktop, `pnpm test:e2e`, `pnpm test:a11y`,
   `pnpm test:lighthouse` y revisión visual con el desarrollador.
6. **Documentación:** registrar decisiones visuales, enlaces/exports de Stitch,
   assets generados y cambios de componentes en bitácora/feature/ADR si aplica.

## 4. Guardrails de assets e imágenes

- Originales pesados no se commitean (`IMG/` está ignorado); solo assets
  optimizados en `public/`.
- No SVG subidos por admin; los assets generados por IA se revisan antes de
  publicar (sin texto ilegible, sin marcas de terceros, sin datos inventados).
- No usar imágenes generadas para simular reseñas, clientes, tiendas físicas,
  sellos de autenticidad ni productos que no existen.
- Mantener el logo y la marca sin alteraciones no aprobadas.
- Todo asset debe tener `alt` significativo o ser decorativo (`alt=""`,
  `aria-hidden`).
