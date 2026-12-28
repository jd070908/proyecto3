import type { Metadata } from "next";

import { LegalOverview } from "@/components/legal/legal-overview";

const description =
  "Términos y condiciones, política de privacidad, cookies, envíos y devoluciones de SESGO PERFUM en un solo documento.";

export const metadata: Metadata = {
  title: "Términos y políticas de servicio",
  description,
  alternates: {
    canonical: "/legal",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Términos y políticas de servicio — SESGO PERFUM",
    description,
    url: "/legal",
    type: "website",
  },
};

export default function LegalOverviewPage() {
  return <LegalOverview />;
}
