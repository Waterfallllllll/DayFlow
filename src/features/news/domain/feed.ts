type FeedArticle = {
  id: string;
  publishedAt: string;
};

function byFreshness(left: FeedArticle, right: FeedArticle): number {
  const byTime = right.publishedAt.localeCompare(left.publishedAt);
  if (byTime !== 0) return byTime;
  return left.id.localeCompare(right.id);
}

/** Сохранённые статьи: свежие сверху. Ранг персонализации на полку не влияет. */
export function savedArticles<T extends FeedArticle>(
  articles: T[],
  isSaved: (id: string) => boolean,
): T[] {
  return articles.filter((article) => isSaved(article.id)).sort(byFreshness);
}
