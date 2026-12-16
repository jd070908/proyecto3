import { PAYMENT_METHODS_TEXT } from "@/lib/payments";

export type LegalSection = {
  title: string;
  paragraphs: readonly string[];
};

export type LegalDocument = {
  title: string;
  intro: string;
  updatedAt: string;
  sections: readonly LegalSection[];
};

export const legalDocuments = {
  privacidad: {
    title: "Política de privacidad",
    intro:
      "Cómo tratamos los datos que nos compartes cuando usas el sitio o nos escribes por WhatsApp.",
    updatedAt: "2026-12-15",
    sections: [
      {
        title: "Datos que recopilamos",
        paragraphs: [
          "No creamos cuentas de clientes ni pedimos datos personales para navegar el catálogo. El carrito guarda en tu navegador los productos y cantidades que eliges, y la lista de deseos guarda las fragancias que marcas para más adelante; esa información no se envía a nuestros servidores hasta que decides abrir WhatsApp o enviarnos una consulta.",
          "Si nos escribes por WhatsApp o usas los botones de contacto, recibimos tu número, tu nombre de perfil y el contenido del mensaje para responder tu consulta y coordinar el pedido.",
          "El sitio no procesa pagos en línea. Los datos para pagar se comparten directamente por WhatsApp cuando confirmas el pedido.",
        ],
      },
      {
        title: "Uso de los datos",
        paragraphs: [
          "Usamos los datos que nos compartes solo para responder consultas, confirmar disponibilidad, coordinar el envío y dar seguimiento al pedido. No los usamos para publicidad ni los vendemos a terceros.",
        ],
      },
      {
        title: "Analítica sin cookies",
        paragraphs: [
          "El sitio está preparado para usar una analítica sin cookies (Umami), que registra visitas agregadas sin identificar personas. Si la analítica está activa, no combina esos datos con tu número de WhatsApp ni con datos personales.",
          "También registramos eventos agregados de intención de compra (validación de carrito y clic en el checkout de WhatsApp) con cantidad de ítems y total, sin datos personales, con retención máxima de 90 días.",
        ],
      },
      {
        title: "Conservación y derechos",
        paragraphs: [
          "Conservamos las conversaciones de WhatsApp durante el tiempo necesario para atender tu consulta y el pedido. Puedes pedirnos acceso, corrección o eliminación de tus datos escribiéndonos por WhatsApp.",
          "También puedes consultar la Política de cookies para saber qué almacenamiento usa el sitio.",
        ],
      },
    ],
  },
  cookies: {
    title: "Política de cookies",
    intro: "Qué tecnologías de almacenamiento usamos y cómo puedes controlarlas.",
    updatedAt: "2026-12-15",
    sections: [
      {
        title: "Cookies técnicas",
        paragraphs: [
          "El sitio público no usa cookies de publicidad ni de seguimiento. El panel de administración usa cookies técnicas necesarias para mantener la sesión iniciada; esas cookies no se usan en la navegación de clientes.",
        ],
      },
      {
        title: "Almacenamiento local del carrito y la lista de deseos",
        paragraphs: [
          "El carrito y la lista de deseos usan el almacenamiento local (localStorage) de tu navegador para recordar los productos, cantidades y fragancias guardadas que eliges. Esa información no contiene datos personales y puedes borrarla vaciando el carrito o la lista de deseos, o eliminando los datos del navegador.",
        ],
      },
      {
        title: "Analítica sin cookies",
        paragraphs: [
          "Si la analítica Umami está activada, funciona sin cookies y sin identificadores personales.",
        ],
      },
      {
        title: "Cómo configurar tu navegador",
        paragraphs: [
          "Puedes bloquear o borrar cookies y almacenamiento local desde la configuración de tu navegador. Si bloqueas el almacenamiento local, el carrito y la lista de deseos no conservarán tus selecciones entre visitas.",
        ],
      },
    ],
  },
  terminos: {
    title: "Términos y condiciones",
    intro:
      "Condiciones de uso del sitio, precios, disponibilidad y proceso de compra por WhatsApp.",
    updatedAt: "2026-12-15",
    sections: [
      {
        title: "Uso del sitio",
        paragraphs: [
          "SESGO PERFUM publica un catálogo informativo de perfumes. Al navegar aceptas usar el sitio de forma lícita y respetar su contenido. El sitio no tiene cuentas de clientes ni procesa pagos en línea.",
        ],
      },
      {
        title: "Precios y disponibilidad",
        paragraphs: [
          "Los precios se muestran en USD. La disponibilidad está sujeta a confirmación al momento del pedido y no se publica la cantidad exacta de stock.",
        ],
      },
      {
        title: "Pedidos y pagos",
        paragraphs: [
          "El pedido se arma en el carrito y se envía por WhatsApp. Antes de cerrar la compra confirmamos disponibilidad, total, envío y datos de pago.",
          `Los métodos de pago disponibles son ${PAYMENT_METHODS_TEXT}. Las instrucciones para pagar y la tasa aplicable, si corresponde, se confirman por WhatsApp.`,
          "La compra queda confirmada cuando el negocio valida el pago y coordina la entrega por WhatsApp.",
        ],
      },
      {
        title: "Envíos, cambios y devoluciones",
        paragraphs: [
          "Los envíos se coordinan dentro de Venezuela. El costo, el plazo y el courier se confirman según el destino antes de despachar.",
          "Los cambios y devoluciones se evalúan caso por caso. Escríbenos por WhatsApp con tu número de pedido para revisar la situación.",
        ],
      },
      {
        title: "Propiedad intelectual",
        paragraphs: [
          "Las marcas y nombres de productos pertenecen a sus respectivos titulares. El diseño, los textos y los recursos propios del sitio son de SESGO PERFUM y no deben reproducirse sin permiso.",
        ],
      },
    ],
  },
  envios: {
    title: "Envíos y devoluciones",
    intro: "Cobertura, coordinación, costos y procedimiento para cambios o devoluciones.",
    updatedAt: "2026-12-15",
    sections: [
      {
        title: "Cobertura",
        paragraphs: [
          "Realizamos envíos dentro de Venezuela. La disponibilidad y el courier se confirman según el destino al momento de coordinar el pedido.",
        ],
      },
      {
        title: "Costos y plazos",
        paragraphs: [
          "El costo y el plazo dependen del destino y del courier. Se informan por WhatsApp antes de despachar y no se cobran automáticamente en el sitio.",
        ],
      },
      {
        title: "Recepción del pedido",
        paragraphs: [
          "Al despachar compartimos los datos de seguimiento disponibles. Revisa el paquete al recibirlo y avísanos por WhatsApp si hay algún inconveniente.",
        ],
      },
      {
        title: "Cambios y devoluciones",
        paragraphs: [
          "Si el producto tiene un problema o no coincide con tu pedido, escríbenos por WhatsApp con tu número de pedido y una descripción del caso. Cada situación se evalúa y se coordina la solución o devolución que corresponda.",
        ],
      },
    ],
  },
} as const satisfies Record<string, LegalDocument>;
