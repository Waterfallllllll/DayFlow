import "server-only";

import {
  CANDIDATE_POOL,
  WEIGHT_INITIAL,
} from "@/features/adaptation/domain/constants";
import { rankArticles } from "@/features/adaptation/domain/rank";
import {
  shouldExplainWeight,
  type ArticleSignal,
} from "@/features/adaptation/domain/signal";
import { applyUserSignal } from "@/features/adaptation/server/apply-user-signal";
import { sumSpentToday } from "@/features/adaptation/server/spent-today";
import { isTimeZoneId } from "@/features/calendar/domain/time";
import { savedArticles } from "@/features/news/domain/feed";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import type {
  ArticleFlags,
  ArticleSignalResult,
  CategoryWeights,
  NewsCategory,
  NewsFeedItem,
  RankedFeedPanel,
} from "@/features/news/types";
import { NEWS_CATEGORY_KEYS } from "@/features/news/types";
import { prisma, type PrismaTx } from "@/server/db";
import { actionFail, actionOk, type ActionResult } from "@/server/result";

/** Запас к пулу 40: скрытые и сохранённые отсекаются до ранга. */
const RANK_SCAN_LIMIT = CANDIDATE_POOL * 2;
const SAVED_LIST_LIMIT = 100;

type ArticleRow = {
  id: string;
  title: string;
  summary: string;
  categoryId: string;
  canonicalUrl: string;
  publishedAt: Date;
  origin: "FEED" | "SEED";
  source: { name: string };
  states: {
    openedAt: Date | null;
    readAt: Date | null;
    savedAt: Date | null;
    hiddenAt: Date | null;
  }[];
};

function isCategory(value: string): value is NewsCategory {
  return (NEWS_CATEGORY_KEYS as readonly string[]).includes(value);
}

function flagsFromState(
  state: ArticleRow["states"][number] | undefined,
): ArticleFlags {
  return {
    opened: Boolean(state?.openedAt),
    read: Boolean(state?.readAt),
    saved: Boolean(state?.savedAt),
    hidden: Boolean(state?.hiddenAt),
  };
}

function toFeedItem(row: ArticleRow): NewsFeedItem | null {
  if (!isCategory(row.categoryId)) return null;
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    category: row.categoryId,
    source: row.source.name,
    url: row.canonicalUrl,
    publishedAt: row.publishedAt.toISOString(),
    flags: flagsFromState(row.states[0]),
  };
}

async function loadWeights(userId: string): Promise<CategoryWeights> {
  const rows = await prisma.userPreference.findMany({
    where: { userId },
    select: { categoryId: true, weight: true },
  });
  const weights = Object.fromEntries(
    NEWS_CATEGORY_KEYS.map((key) => [key, WEIGHT_INITIAL]),
  ) as CategoryWeights;

  for (const row of rows) {
    if (isCategory(row.categoryId)) weights[row.categoryId] = row.weight;
  }
  return weights;
}

async function loadSavedItems(userId: string): Promise<NewsFeedItem[]> {
  const rows = await prisma.articleState.findMany({
    where: {
      userId,
      savedAt: { not: null },
      hiddenAt: null,
    },
    orderBy: { savedAt: "desc" },
    take: SAVED_LIST_LIMIT,
    select: {
      openedAt: true,
      readAt: true,
      savedAt: true,
      hiddenAt: true,
      article: {
        select: {
          id: true,
          title: true,
          summary: true,
          categoryId: true,
          canonicalUrl: true,
          publishedAt: true,
          origin: true,
          source: { select: { name: true } },
        },
      },
    },
  });

  const items = rows.flatMap((row) => {
    const item = toFeedItem({
      ...row.article,
      source: row.article.source,
      states: [
        {
          openedAt: row.openedAt,
          readAt: row.readAt,
          savedAt: row.savedAt,
          hiddenAt: row.hiddenAt,
        },
      ],
    });
    return item ? [item] : [];
  });

  return savedArticles(items, () => true);
}

export async function loadRankedFeed(userId: string): Promise<RankedFeedPanel> {
  const nowIso = new Date().toISOString();
  const [rows, weights, success, saved] = await Promise.all([
    prisma.newsArticle.findMany({
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      take: RANK_SCAN_LIMIT,
      include: {
        source: { select: { name: true } },
        states: {
          where: { userId },
          take: 1,
          select: {
            openedAt: true,
            readAt: true,
            savedAt: true,
            hiddenAt: true,
          },
        },
      },
    }),
    loadWeights(userId),
    prisma.newsSource.findFirst({
      where: { enabled: true, lastSuccessAt: { not: null } },
      orderBy: { lastSuccessAt: "desc" },
      select: { lastSuccessAt: true },
    }),
    loadSavedItems(userId),
  ]);

  const byId = new Map<string, NewsFeedItem>();
  for (const row of rows) {
    const item = toFeedItem(row);
    if (item) byId.set(item.id, item);
  }

  const ranked = rankArticles(
    rows.flatMap((row) => {
      const item = byId.get(row.id);
      if (!item) return [];
      return [
        {
          id: item.id,
          categoryId: item.category,
          publishedAt: item.publishedAt,
          read: item.flags.read,
          hidden: item.flags.hidden,
          saved: item.flags.saved,
          seed: row.origin === "SEED",
        },
      ];
    }),
    weights,
    nowIso,
  );

  const feed = ranked.flatMap((article) => {
    const item = byId.get(article.id);
    return item ? [item] : [];
  });

  return {
    items: feed,
    saved,
    weights,
    lastSuccessAt: success?.lastSuccessAt?.toISOString() ?? null,
  };
}

export async function loadSavedArticles(userId: string): Promise<NewsFeedItem[]> {
  return loadSavedItems(userId);
}

type StateStamp = {
  openedAt: Date | null;
  readAt: Date | null;
  savedAt: Date | null;
  hiddenAt: Date | null;
};

function nextState(
  current: StateStamp,
  signal: ArticleSignal,
  now: Date,
  restoreSaved: boolean,
): { next: StateStamp; applied: boolean; writeInteraction: boolean } {
  switch (signal) {
    case "OPEN":
      if (current.openedAt) {
        return { next: current, applied: false, writeInteraction: true };
      }
      return {
        next: { ...current, openedAt: now },
        applied: true,
        writeInteraction: true,
      };
    case "READ":
      if (current.readAt) {
        return { next: current, applied: false, writeInteraction: false };
      }
      return {
        next: { ...current, readAt: now },
        applied: true,
        writeInteraction: true,
      };
    case "SAVE":
      if (current.savedAt && !current.hiddenAt) {
        return { next: current, applied: false, writeInteraction: false };
      }
      return {
        next: { ...current, savedAt: now, hiddenAt: null },
        applied: true,
        writeInteraction: true,
      };
    case "UNSAVE":
      if (!current.savedAt) {
        return { next: current, applied: false, writeInteraction: false };
      }
      return {
        next: { ...current, savedAt: null },
        applied: true,
        writeInteraction: true,
      };
    case "HIDE":
      if (current.hiddenAt) {
        return { next: current, applied: false, writeInteraction: false };
      }
      return {
        next: { ...current, hiddenAt: now, savedAt: null },
        applied: true,
        writeInteraction: true,
      };
    case "UNHIDE":
      if (!current.hiddenAt) {
        return { next: current, applied: false, writeInteraction: false };
      }
      return {
        next: {
          ...current,
          hiddenAt: null,
          savedAt: restoreSaved ? current.savedAt ?? now : current.savedAt,
        },
        applied: true,
        writeInteraction: true,
      };
    default:
      return { next: current, applied: false, writeInteraction: false };
  }
}

type LockedState = {
  id: string;
  openedAt: Date | null;
  readAt: Date | null;
  savedAt: Date | null;
  hiddenAt: Date | null;
};

/** Блокирует строку статьи, затем состояние и предпочтение категории, если они есть. */
async function lockSignalRows(
  tx: PrismaTx,
  userId: string,
  articleId: string,
  categoryId: string,
): Promise<{ state: LockedState | null; weight: number }> {
  const articles = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT id
    FROM "NewsArticle"
    WHERE id = ${articleId}::uuid
    FOR UPDATE
  `;
  if (articles.length === 0) {
    throw new Error("Статья исчезла во время транзакции.");
  }

  const states = await tx.$queryRaw<LockedState[]>`
    SELECT id, "openedAt", "readAt", "savedAt", "hiddenAt"
    FROM "ArticleState"
    WHERE "userId" = ${userId}::uuid AND "articleId" = ${articleId}::uuid
    FOR UPDATE
  `;

  const prefs = await tx.$queryRaw<Array<{ weight: number }>>`
    SELECT weight
    FROM "UserPreference"
    WHERE "userId" = ${userId}::uuid AND "categoryId" = ${categoryId}
    FOR UPDATE
  `;

  return {
    state: states[0] ?? null,
    weight: prefs[0]?.weight ?? WEIGHT_INITIAL,
  };
}

/**
 * Пишет состояние статьи, взаимодействие и при реальном переходе —
 * вес с журналом в одной транзакции.
 */
export async function recordArticleSignalForUser(
  userId: string,
  timeZone: string,
  articleId: string,
  signal: ArticleSignal,
  restoreSaved = false,
): Promise<ActionResult<ArticleSignalResult>> {
  if (!isTimeZoneId(timeZone)) {
    return actionFail("VALIDATION", "Некорректный пояс.");
  }

  const article = await prisma.newsArticle.findUnique({
    where: { id: articleId },
    select: { id: true, categoryId: true },
  });
  if (!article) return actionFail("NOT_FOUND", "Статья не найдена.");
  if (!isCategory(article.categoryId)) {
    return actionFail("UNEXPECTED", "У статьи неизвестная категория.");
  }

  const categoryId = article.categoryId;
  const categoryTitle = NEWS_CATEGORY_LABEL[categoryId];
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const locked = await lockSignalRows(tx, userId, articleId, categoryId);
    const existing = locked.state;

    const current: StateStamp = existing ?? {
      openedAt: null,
      readAt: null,
      savedAt: null,
      hiddenAt: null,
    };

    // После HIDE savedAt уже null. Тост «Отменить» передаёт restoreSaved,
    // чтобы вернуть статью на полку без второго сигнала SAVE.
    const transition = nextState(current, signal, now, restoreSaved);
    const next = transition.next;

    const state = existing
      ? await tx.articleState.update({
          where: { id: existing.id },
          data: {
            openedAt: next.openedAt,
            readAt: next.readAt,
            savedAt: next.savedAt,
            hiddenAt: next.hiddenAt,
          },
        })
      : await tx.articleState.create({
          data: {
            userId,
            articleId,
            openedAt: next.openedAt,
            readAt: next.readAt,
            savedAt: next.savedAt,
            hiddenAt: next.hiddenAt,
          },
        });

    if (transition.writeInteraction) {
      await tx.userInteraction.create({
        data: { userId, articleId, signal },
      });
    }

    let weightChange: ArticleSignalResult["weightChange"] = null;

    if (transition.applied) {
      const spentToday = await sumSpentToday(tx, {
        userId,
        categoryId,
        timeZone,
        now,
      });

      const change = await applyUserSignal(tx, {
        userId,
        categoryId,
        categoryTitle,
        signal,
        articleId,
        currentWeight: locked.weight,
        spentToday,
      });

      if (shouldExplainWeight(change)) {
        weightChange = {
          categoryTitle,
          oldWeight: change.oldWeight,
          newWeight: change.newWeight,
          reason: change.reason,
          clip: change.clip,
        };
      }
    }

    return {
      state: {
        opened: Boolean(state.openedAt),
        read: Boolean(state.readAt),
        saved: Boolean(state.savedAt),
        hidden: Boolean(state.hiddenAt),
      },
      weightChange,
    } satisfies ArticleSignalResult;
  });

  return actionOk(result);
}

export async function restoreHiddenForUser(
  userId: string,
): Promise<ActionResult<{ restored: number }>> {
  const hidden = await prisma.articleState.findMany({
    where: { userId, hiddenAt: { not: null } },
    select: { articleId: true },
  });

  if (hidden.length === 0) return actionOk({ restored: 0 });

  await prisma.$transaction(async (tx) => {
    await tx.articleState.updateMany({
      where: { userId, hiddenAt: { not: null } },
      data: { hiddenAt: null },
    });

    await tx.userInteraction.createMany({
      data: hidden.map((row) => ({
        userId,
        articleId: row.articleId,
        signal: "UNHIDE" as const,
      })),
    });
  });

  return actionOk({ restored: hidden.length });
}
