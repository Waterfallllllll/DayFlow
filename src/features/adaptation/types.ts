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
