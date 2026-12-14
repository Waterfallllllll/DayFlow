export const FEED_LIMIT = 12;

type FeedArticle = {
  id: string;
  publishedAt: string;
};

function byFreshness(left: FeedArticle, right: FeedArticle): number {
  const byTime = right.publishedAt.localeCompare(left.publishedAt);
  if (byTime !== 0) return byTime;
  return left.id.localeCompare(right.id);
}

/** Двенадцать самых свежих статей, без сохранённых и скрытых. */
export function visibleFeed<T extends FeedArticle>(
  articles: T[],
  isExcluded: (id: string) => boolean,
): T[] {
  return articles
    .filter((article) => !isExcluded(article.id))
    .sort(byFreshness)
    .slice(0, FEED_LIMIT);
}

export function savedArticles<T extends FeedArticle>(
  articles: T[],
  isSaved: (id: string) => boolean,
): T[] {
  return articles.filter((article) => isSaved(article.id)).sort(byFreshness);
}
