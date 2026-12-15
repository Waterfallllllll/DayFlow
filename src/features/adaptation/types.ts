export type AdaptationCategory = {
  id: string;
  title: string;
};

export type AdaptationArticle = {
  id: string;
  title: string;
  categoryId: string;
  publishedAt: string;
  seed: boolean;
};

export type ArticleMark = {
  read: boolean;
  saved: boolean;
  hidden: boolean;
};

export type JournalEntry = {
  id: string;
  createdAt: string;
  categoryId: string;
  oldWeight: number;
  newWeight: number;
  reason: string;
};

export type AdaptationCounter = {
  id: "open" | "read" | "save" | "hide";
  label: string;
  value: number;
};

export type AdaptationSnapshot = {
  categories: AdaptationCategory[];
  weights: Record<string, number>;
  articles: AdaptationArticle[];
  marks: Record<string, ArticleMark>;
  journal: JournalEntry[];
  counters: AdaptationCounter[];
  nowIso: string;
  timeZone: string;
};

export type WeightChangeResult = {
  categoryId: string;
  categoryTitle: string;
  oldWeight: number;
  newWeight: number;
  reason: string;
  clip: "NONE" | "STEP" | "DAILY_CAP" | "WEIGHT_BOUND";
};
