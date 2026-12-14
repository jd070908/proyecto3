# Idea naciente — SESGO PERFUM

- **Etapa:** 1 de 3 — cuando se gestó la idea
- **Fecha:** 2026-12-13
- **Estado:** cerrada (pasa a `02-idea-en-desarrollo.md`)

---

## 1. Origen

El negocio vende perfumes árabes y de diseñador por redes sociales y WhatsApp.
No tiene un catálogo central, recibe consultas repetidas y depende de imágenes
sueltas para mostrar productos. La marca ya existe y aporta su logo: fondo negro,
tipografía serif dorada, estética de perfumería de nicho.

## 2. Problema

- El comprador no puede explorar el catálogo ni comparar fragancias.
- Filtrar por marca, tipo o familia olfativa es imposible en redes sociales.
- Cada venta exige ida y vuelta de mensajes para precio, stock y variantes.
- El negocio no tiene una fuente única de verdad para su inventario.
- La presencia digital no transmite la calidad de la marca.

## 3. Público

- Personas que buscan perfumes árabes o de diseñador y compran por WhatsApp.
- Compradores que valoran asesoramiento y una experiencia visual cuidada.
- El dueño/encargado, que necesita publicar y actualizar productos sin depender
  de un desarrollador.

## 4. Propuesta de valor

Un catálogo editorial, rápido y confiable que permite descubrir por marca, tipo
y familia olfativa, armar un carrito y cerrar el pedido por WhatsApp con toda la
información ya escrita.

## 5. Restricciones y principios

- Checkout por WhatsApp, sin pasarela de pago en v1.
- Panel admin separado del sitio público.
- Sin secretos en el código; todo por variables de entorno.
- Diseño no genérico: la identidad del logo manda.
- Código simple, legible y testeado; sin sobreingeniería.
- Documentación como parte del producto.
- Nunca trabajar en `main`; ramas y PRs.

## 6. Hipótesis

| ID | Hipótesis | Cómo se valida |
| --- | --- | --- |
| H-01 | Los filtros por marca/tipo/familia reducen consultas repetidas. | Analítica de uso de filtros + feedback del negocio |
| H-02 | El carrito con mensaje prellenado aumenta pedidos concretados. | Clics en checkout vs. consultas manuales |
| H-03 | Una ficha completa (notas, tamaño, precio) mejora la conversión. | Tiempo en página + clics a WhatsApp |
| H-04 | El admin autónomo ahorra tiempo operativo. | Tiempo de publicación < 5 min |

## 7. Alcance inicial

- Catálogo con filtros y búsqueda.
- Ficha de producto.
- Carrito y checkout por WhatsApp.
- Admin con login, CRUD de perfumes, marcas, familias, imágenes y FAQ.
- SEO, legales y FAQ.
- Tests por feature y documentación.

## 8. Fuera de alcance

Pago online, cuentas de cliente, reseñas, wishlist, multi-idioma, WhatsApp API,
facturación, envíos calculados, app móvil.

## 9. Decisiones tomadas

1. Stack orientado a SEO y simplicidad: Next.js + Postgres.
2. El precio y el stock se validan en el servidor antes del checkout.
3. El admin vive en `/admin` y no se enlaza desde el sitio público.
4. La identidad visual parte del logo aportado.
5. La documentación se organiza en tres etapas de idea + metodología + logs.

## 10. Preguntas que quedaron abiertas

Ver [preguntas-abiertas.md](../00-discovery/preguntas-abiertas.md). Las
principales: país/moneda, variantes por tamaño, alcance del admin, imágenes,
FAQ y datos legales.

## 11. Criterio para pasar a la siguiente etapa

- Requisitos v0.1 escritos.
- Stack y modelo de datos propuestos.
- Preguntas bloqueantes identificadas.
- Aprobación del desarrollador para empezar F1.
