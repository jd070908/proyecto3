import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { legalDocuments } from "@/lib/legal";

const document = legalDocuments.cookies;

export const metadata: Metadata = {
  title: document.title,
  description: document.intro,
  alternates: {
    canonical: "/legal/cookies",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function CookiesPage() {
  return <LegalPage document={document} />;
}
