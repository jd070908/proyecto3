import { serializeJsonLd } from "@/lib/catalog/jsonld";

type JsonLdProps = {
  data: unknown;
};

/**
 * Renderiza datos estructurados como script nativo (no ejecutable). El
 * serializador escapa `<` para evitar cierres prematuros de la etiqueta.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
