export const NEWS_CATEGORY_KEYS = [
  "technology",
  "science",
  "business",
  "culture",
  "sports",
  "world",
  "health",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORY_KEYS)[number];

export type NewsArticleDraft = {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  source: string;
  url: string;
  publishedAt: string;
};

export type ArticleFlags = {
  read: boolean;
  opened: boolean;
  saved: boolean;
  hidden: boolean;
};

export const EMPTY_ARTICLE_FLAGS: ArticleFlags = {
  read: false,
  opened: false,
  saved: false,
  hidden: false,
};

export type NewsFeedItem = NewsArticleDraft & {
  flags: ArticleFlags;
};

export type CategoryWeights = Record<NewsCategory, number>;

export type RankedFeedPanel = {
  items: NewsFeedItem[];
  saved: NewsFeedItem[];
  weights: CategoryWeights;
  lastSuccessAt: string | null;
};

export type RefreshFeedsResult = {
  added: number;
  skippedDuplicates: number;
  failures: { sourceName: string; message: string }[];
  throttled: boolean;
};

export type ArticleSignalResult = {
  state: ArticleFlags;
  weightChange: null | {
    categoryTitle: string;
    oldWeight: number;
    newWeight: number;
    reason: string;
    clip: "NONE" | "STEP" | "DAILY_CAP" | "WEIGHT_BOUND";
  };
};
