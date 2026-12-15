import "server-only";

import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import { rankArticles } from "@/features/adaptation/domain/rank";
import type { ArticleSignal } from "@/features/adaptation/domain/signal";
import { savedArticles } from "@/features/news/domain/feed";
import type {
  ArticleFlags,
  ArticleSignalResult,
  CategoryWeights,
  NewsCategory,
  NewsFeedItem,
  RankedFeedPanel,
} from "@/features/news/types";
import { NEWS_CATEGORY_KEYS } from "@/features/news/types";
import { prisma } from "@/server/db";
import { actionFail, actionOk, type ActionResult } from "@/server/result";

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

export async function loadRankedFeed(userId: string): Promise<RankedFeedPanel> {
  const nowIso = new Date().toISOString();
  const [rows, weights, success] = await Promise.all([
    prisma.newsArticle.findMany({
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      take: 80,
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
  ]);

  const items = rows
    .map(toFeedItem)
    .filter((item): item is NewsFeedItem => item != null);

  const byId = new Map(items.map((item) => [item.id, item]));
  const ranked = rankArticles(
    rows.flatMap((row) => {
      const item = toFeedItem(row);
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

  const saved = savedArticles(items, (id) => {
    const item = byId.get(id);
    return Boolean(item?.flags.saved && !item.flags.hidden);
  });

  return {
    items: feed,
    saved,
    weights,
    lastSuccessAt: success?.lastSuccessAt?.toISOString() ?? null,
  };
}

export async function loadSavedArticles(userId: string): Promise<NewsFeedItem[]> {
  const panel = await loadRankedFeed(userId);
  return panel.saved;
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

/**
 * Пишет состояние статьи и взаимодействие.
 * Пересчёт веса через applyUserSignal — пункт 16 плана.
 */
export async function recordArticleSignalForUser(
  userId: string,
  articleId: string,
  signal: ArticleSignal,
  restoreSaved = false,
): Promise<ActionResult<ArticleSignalResult>> {
  const article = await prisma.newsArticle.findUnique({
    where: { id: articleId },
    select: { id: true },
  });
  if (!article) return actionFail("NOT_FOUND", "Статья не найдена.");

  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.articleState.findUnique({
      where: { userId_articleId: { userId, articleId } },
    });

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

    // applyUserSignal подключается в пункте 16.

    return {
      state: {
        opened: Boolean(state.openedAt),
        read: Boolean(state.readAt),
        saved: Boolean(state.savedAt),
        hidden: Boolean(state.hiddenAt),
      },
      weightChange: null,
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
