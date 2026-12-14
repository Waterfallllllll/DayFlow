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
