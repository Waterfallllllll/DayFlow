import type { NewsCategory } from "@/features/news/types";

export type FeedConfig = {
  categoryId: NewsCategory;
  name: string;
  siteUrl: string;
  feedUrl: string;
};

/**
 * Рабочие https-фиды, проверенные запросом без ключа.
 * Не больше одного на категорию. Адрес от пользователя не принимается.
 */
export const FEED_CATALOG: readonly FeedConfig[] = [
  {
    categoryId: "technology",
    name: "Habr",
    siteUrl: "https://habr.com",
    feedUrl: "https://habr.com/ru/rss/all/all/?fl=ru",
  },
  {
    categoryId: "science",
    name: "N+1",
    siteUrl: "https://nplus1.ru",
    feedUrl: "https://nplus1.ru/rss",
  },
  {
    categoryId: "business",
    name: "РБК",
    siteUrl: "https://www.rbc.ru",
    feedUrl: "https://rssexport.rbc.ru/rbcnews/news/30/full.rss",
  },
  {
    categoryId: "culture",
    name: "The Guardian Culture",
    siteUrl: "https://www.theguardian.com/culture",
    feedUrl: "https://www.theguardian.com/culture/rss",
  },
  {
    categoryId: "sports",
    name: "Спорт-Экспресс",
    siteUrl: "https://www.sport-express.ru",
    feedUrl: "https://www.sport-express.ru/services/materials/news/se/",
  },
  {
    categoryId: "world",
    name: "BBC World",
    siteUrl: "https://www.bbc.com/news/world",
    feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
  },
  {
    categoryId: "health",
    name: "WHO",
    siteUrl: "https://www.who.int",
    feedUrl: "https://www.who.int/rss-feeds/news-english.xml",
  },
] as const;

export const FEED_USER_AGENT = "DayFlow/0.1 (personal demo)";
export const FEED_TIMEOUT_MS = 8_000;
export const FEED_TOTAL_BUDGET_MS = 45_000;
export const FEED_THROTTLE_MS = 60_000;
