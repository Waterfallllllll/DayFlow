import {
  CANDIDATE_POOL,
  DIVERSITY_LIMIT,
  DIVERSITY_WINDOW,
  FEED_FRESH_MS,
  MIN_ELIGIBLE,
  READ_FACTOR,
  RECENCY_12H,
  RECENCY_12H_MS,
  RECENCY_48H,
  RECENCY_48H_MS,
  RECENCY_7D,
  RECENCY_7D_MS,
  RECENCY_OLDER,
  UNREAD_FACTOR,
  WEIGHT_INITIAL,
} from "@/features/adaptation/domain/constants";

export type RankableArticle = {
  id: string;
  categoryId: string;
  publishedAt: string;
  read: boolean;
  hidden: boolean;
  saved: boolean;
  seed: boolean;
};

function ageMs(publishedAt: string, nowIso: string): number {
  return new Date(nowIso).getTime() - new Date(publishedAt).getTime();
}

export function recencyFactor(publishedAt: string, nowIso: string): number {
  const age = ageMs(publishedAt, nowIso);
  if (age <= RECENCY_12H_MS) return RECENCY_12H;
  if (age <= RECENCY_48H_MS) return RECENCY_48H;
  if (age <= RECENCY_7D_MS) return RECENCY_7D;
  return RECENCY_OLDER;
}

function isFresh(article: RankableArticle, nowIso: string): boolean {
  return article.seed || ageMs(article.publishedAt, nowIso) <= FEED_FRESH_MS;
}

function byRank<T extends RankableArticle>(
  weights: Readonly<Record<string, number>>,
  nowIso: string,
) {
  return (left: T, right: T) => {
    const scoreDelta = score(right, weights, nowIso) - score(left, weights, nowIso);
    if (scoreDelta !== 0) return scoreDelta;

    const byTime = right.publishedAt.localeCompare(left.publishedAt);
    if (byTime !== 0) return byTime;

    return left.id.localeCompare(right.id);
  };
}

function score(
  article: RankableArticle,
  weights: Readonly<Record<string, number>>,
  nowIso: string,
): number {
  const weight = weights[article.categoryId] ?? WEIGHT_INITIAL;
  const readFactor = article.read ? READ_FACTOR : UNREAD_FACTOR;
  return weight * recencyFactor(article.publishedAt, nowIso) * readFactor;
}

function eligiblePool<T extends RankableArticle>(articles: T[], nowIso: string): T[] {
  const visible = articles.filter((article) => !article.hidden && !article.saved);
  const fresh = visible.filter((article) => isFresh(article, nowIso));

  if (fresh.length >= MIN_ELIGIBLE) return fresh;

  const older = visible
    .filter((article) => !isFresh(article, nowIso))
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

  return fresh.concat(older.slice(0, MIN_ELIGIBLE - fresh.length));
}

/** Двенадцатка: не больше пяти статей одной категории, затем добор без предела. */
function takeFeed<T extends RankableArticle>(sorted: T[]): T[] {
  const picked: T[] = [];
  const deferred: T[] = [];
  const counts = new Map<string, number>();

  for (const article of sorted) {
    const count = counts.get(article.categoryId) ?? 0;
    if (count >= DIVERSITY_LIMIT) {
      deferred.push(article);
      continue;
    }

    picked.push(article);
    counts.set(article.categoryId, count + 1);
    if (picked.length === DIVERSITY_WINDOW) return picked;
  }

  for (const article of deferred) {
    if (picked.length === DIVERSITY_WINDOW) break;
    picked.push(article);
  }

  return picked;
}

/**
 * Порядок подборки по разделу 16.5.
 * Скрытые и сохранённые не входят. Счёт — целый `weight * recency * readFactor`.
 */
export function rankArticles<T extends RankableArticle>(
  articles: T[],
  weights: Readonly<Record<string, number>>,
  nowIso: string,
): T[] {
  const sorted = eligiblePool(articles, nowIso)
    .sort(byRank(weights, nowIso))
    .slice(0, CANDIDATE_POOL);

  return takeFeed(sorted);
}
