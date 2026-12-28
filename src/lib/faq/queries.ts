import { asc, eq } from "drizzle-orm";

import type { Database } from "@/db/client";
import { faqs } from "@/db/schema";

export type PublishedFaq = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  position: number;
};

export async function listPublishedFaqs(database: Database): Promise<PublishedFaq[]> {
  const rows = await database
    .select({
      id: faqs.id,
      question: faqs.question,
      answer: faqs.answer,
      category: faqs.category,
      position: faqs.position,
    })
    .from(faqs)
    .where(eq(faqs.isPublished, true))
    .orderBy(asc(faqs.position), asc(faqs.createdAt));

  return rows;
}
