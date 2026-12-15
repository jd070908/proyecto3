import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { legalDocuments } from "@/lib/legal";

const document = legalDocuments.envios;

export const metadata: Metadata = {
  title: document.title,
  description: document.intro,
  alternates: {
    canonical: "/legal/envios",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function EnviosPage() {
  return <LegalPage document={document} />;
}
