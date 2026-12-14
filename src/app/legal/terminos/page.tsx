import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { legalDocuments } from "@/lib/legal";

const document = legalDocuments.terminos;

export const metadata: Metadata = {
  title: document.title,
  description: document.intro,
  robots: {
    index: false,
    follow: true,
  },
};

export default function TerminosPage() {
  return <LegalPage document={document} />;
}
