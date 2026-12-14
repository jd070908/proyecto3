export type LegalDocument = {
  title: string;
  intro: string;
  sections: readonly string[];
};

export const legalDocuments = {
  privacidad: {
    title: "Política de privacidad",
    intro:
      "Cómo recopilamos, usamos y protegemos los datos que nos compartís a través del sitio y de WhatsApp.",
    sections: [
      "Datos de contacto y conversaciones de WhatsApp",
      "Analítica sin cookies y datos técnicos",
      "Conservación, acceso y derechos",
      "Contacto del responsable",
    ],
  },
  cookies: {
    title: "Política de cookies",
    intro:
      "Qué tecnologías de almacenamiento usamos y cómo podés controlarlas.",
    sections: [
      "Cookies estrictamente necesarias",
      "Analítica sin cookies",
      "Cómo configurar tu navegador",
    ],
  },
  terminos: {
    title: "Términos y condiciones",
    intro:
      "Condiciones de uso del sitio, precios, disponibilidad y proceso de compra por WhatsApp.",
    sections: [
      "Uso del sitio",
      "Precios en USD y disponibilidad",
      "Proceso de compra y confirmación",
      "Propiedad intelectual",
    ],
  },
  envios: {
    title: "Envíos y devoluciones",
    intro:
      "Cobertura, plazos, costos y procedimiento para cambios o devoluciones.",
    sections: [
      "Cobertura nacional",
      "Plazos y costos",
      "Recepción del pedido",
      "Cambios y devoluciones",
    ],
  },
} as const satisfies Record<string, LegalDocument>;
