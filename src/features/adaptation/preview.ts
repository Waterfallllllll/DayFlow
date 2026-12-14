import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import { REASON_HIDE, REASON_SAVE } from "@/features/adaptation/domain/reasons";
import type {
  AdaptationArticle,
  AdaptationCounter,
  ArticleMark,
  JournalEntry,
} from "@/features/adaptation/types";

/** Совпадает с id первой технологической статьи учебного набора ленты. */
export const PREVIEW_SAVED_ARTICLE_ID = "seed-technology-1";
/** Совпадает с id первой спортивной статьи учебного набора ленты. */
export const PREVIEW_HIDDEN_ARTICLE_ID = "seed-sports-1";
const PREVIEW_READ_ARTICLE_ID = "seed-science-1";

export const PREVIEW_COUNTERS: AdaptationCounter[] = [
  { id: "open", label: "Открыто", value: 1 },
  { id: "read", label: "Прочитано", value: 1 },
  { id: "save", label: "Сохранено", value: 1 },
  { id: "hide", label: "Скрыто", value: 1 },
];

export function previewWeights(categoryIds: string[]): Record<string, number> {
  return Object.fromEntries(
    categoryIds.map((id) => {
      if (id === "technology") return [id, 1180];
      if (id === "sports") return [id, 760];
      return [id, WEIGHT_INITIAL];
    }),
  );
}

export function previewMarks(
  articles: Pick<AdaptationArticle, "id">[],
): Record<string, ArticleMark> {
  return Object.fromEntries(
    articles.map((article) => [
      article.id,
      {
        read: article.id === PREVIEW_READ_ARTICLE_ID,
        saved: article.id === PREVIEW_SAVED_ARTICLE_ID,
        hidden: article.id === PREVIEW_HIDDEN_ARTICLE_ID,
      },
    ]),
  );
}

/** Две строки примера 16.6: сохранение технологий и скрытие спорта. Новые сверху. */
export function previewJournal(nowIso: string): JournalEntry[] {
  const now = new Date(nowIso).getTime();

  return [
    {
      id: "preview-save-technology",
      createdAt: new Date(now - 3 * 60 * 1000).toISOString(),
      categoryId: "technology",
      oldWeight: WEIGHT_INITIAL,
      newWeight: 1180,
      reason: REASON_SAVE,
    },
    {
      id: "preview-hide-sports",
      createdAt: new Date(now - 8 * 60 * 1000).toISOString(),
      categoryId: "sports",
      oldWeight: WEIGHT_INITIAL,
      newWeight: 760,
      reason: REASON_HIDE,
    },
  ];
}
