# ADR-0003 — Dirección de diseño editorial y componentes propios

- **Estado:** propuesto (pendiente Q-08)
- **Fecha:** 2026-12-13
- **Decisores:** desarrollador + IA

## Contexto

El cliente aportó un logo de estética editorial: fondo negro, serif dorada,
líneas finas. El requisito explícito es evitar diseños genéricos de plantilla.
El público valora una experiencia de perfumería de nicho.

## Decisión

- Paleta: negro `#0A0A0A`, dorado `#C6A15B`, marfil `#F4EFE6`, gris `#8A8A8A`.
- Tipografía display serif (Cormorant Garamond o Fraunces) + sans humanista
  (Satoshi o Manrope), self-hosted.
- Grilla editorial asimétrica, mucho espacio en blanco, reglas doradas finas.
- Componentes propios sobre Radix primitives; **no** se usa el look por defecto
  de shadcn/ui.
- Fotografía de producto protagonista, con placeholders elegantes mientras no
  haya fotos reales.
- Motion sutil y respeto por `prefers-reduced-motion`.

## Consecuencias

**Positivas**

- Identidad coherente con el logo y el posicionamiento premium.
- Accesibilidad por Radix + estilos propios.
- No hay deuda visual de una plantilla.

**Negativas**

- Más trabajo de diseño/implementación que usar un kit.
- Requiere fotos de calidad para lucirse.
- Hay que validar contraste y rendimiento de fuentes.

**Neutrales**

- Los tokens permiten ajustar la paleta sin reescribir componentes.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
| --- | --- |
| shadcn/ui tal cual | Estética clonada, poco diferencial |
| Tema oscuro genérico | No dialoga con el logo ni con el producto |
| Plantilla de e-commerce | Diseño predecible y difícil de personalizar |
| Minimalismo blanco | Se aleja de la identidad aportada |

## Seguimiento

- [ ] Confirmar tipografías y referencias (Q-08).
- [ ] Definir tokens finales en F1.
- [ ] Probar contraste AA.
- [ ] Crear guía de fotografía para el cliente.
