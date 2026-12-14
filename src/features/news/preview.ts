import { reserveArticles } from "@/features/news/domain/reserve";
import type { NewsArticleDraft } from "@/features/news/types";

/** 21 резервная статья, по три на категорию, за последние двое суток от переданного мгновения. */
export function previewArticles(nowIso: string): NewsArticleDraft[] {
  return reserveArticles(nowIso);
}
