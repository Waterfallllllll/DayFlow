import "server-only";

import {
  FEED_CATALOG,
  FEED_THROTTLE_MS,
  FEED_TIMEOUT_MS,
  FEED_TOTAL_BUDGET_MS,
  FEED_USER_AGENT,
  type FeedConfig,
} from "@/features/news/config/feeds";
import { isTitleDuplicate } from "@/features/news/domain/canonicalize";
import { parseFeedXml, type ParsedFeedItem } from "@/features/news/domain/parse-feed";
import type { RefreshFeedsResult } from "@/features/news/types";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

type SourceRow = {
  id: string;
  name: string;
  categoryId: string;
  feedUrl: string;
};

async function ensureSources(): Promise<SourceRow[]> {
  return Promise.all(
    FEED_CATALOG.map((feed) =>
      prisma.newsSource.upsert({
        where: { feedUrl: feed.feedUrl },
        create: {
          categoryId: feed.categoryId,
          name: feed.name,
          siteUrl: feed.siteUrl,
          feedUrl: feed.feedUrl,
          enabled: true,
        },
        update: {
          categoryId: feed.categoryId,
          name: feed.name,
          siteUrl: feed.siteUrl,
          enabled: true,
        },
        select: {
          id: true,
          name: true,
          categoryId: true,
          feedUrl: true,
        },
      }),
    ),
  );
}

async function lastGlobalSuccessAt(): Promise<Date | null> {
  const row = await prisma.newsSource.findFirst({
    where: {
      enabled: true,
      feedUrl: { in: FEED_CATALOG.map((feed) => feed.feedUrl) },
      lastSuccessAt: { not: null },
    },
    orderBy: { lastSuccessAt: "desc" },
    select: { lastSuccessAt: true },
  });
  return row?.lastSuccessAt ?? null;
}

async function fetchFeedXml(feedUrl: string, remainingMs: number): Promise<string> {
  const timeout = Math.min(FEED_TIMEOUT_MS, remainingMs);
  if (timeout <= 0) {
    throw new Error("Превышено общее время обновления.");
  }

  const response = await fetch(feedUrl, {
    headers: {
      "User-Agent": FEED_USER_AGENT,
      Accept:
        "application/rss+xml, application/atom+xml, application/xml, text/xml",
    },
    signal: AbortSignal.timeout(timeout),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Источник ответил ${response.status}.`);
  }

  return response.text();
}

/** Только titleKey: URL и guid закрывает unique + P2002 без лишних SELECT. */
async function isTitleKeyDuplicate(item: ParsedFeedItem): Promise<boolean> {
  if (!item.titleKey) return false;

  const windowStart = new Date(
    item.publishedAt.getTime() - 3 * 24 * 60 * 60 * 1000,
  );
  const windowEnd = new Date(
    item.publishedAt.getTime() + 3 * 24 * 60 * 60 * 1000,
  );

  const sameTitle = await prisma.newsArticle.findMany({
    where: {
      titleKey: item.titleKey,
      publishedAt: { gte: windowStart, lte: windowEnd },
    },
    select: { publishedAt: true },
    take: 20,
  });

  return sameTitle.some((row) =>
    isTitleDuplicate(row.publishedAt, item.publishedAt),
  );
}

async function insertItem(
  source: SourceRow,
  item: ParsedFeedItem,
  fetchedAt: Date,
): Promise<"added" | "duplicate"> {
  if (await isTitleKeyDuplicate(item)) return "duplicate";

  try {
    await prisma.newsArticle.create({
      data: {
        sourceId: source.id,
        categoryId: source.categoryId,
        externalGuid: item.externalGuid,
        canonicalUrl: item.canonicalUrl,
        title: item.title,
        summary: item.summary,
        publishedAt: item.publishedAt,
        origin: "FEED",
        titleKey: item.titleKey,
        fetchedAt,
      },
    });
    return "added";
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return "duplicate";
    }
    throw error;
  }
}

async function ingestSource(
  source: SourceRow,
  feed: FeedConfig,
  remainingMs: number,
): Promise<{ added: number; skipped: number; error?: string }> {
  const attemptedAt = new Date();
  try {
    const xml = await fetchFeedXml(feed.feedUrl, remainingMs);
    const items = parseFeedXml(xml, attemptedAt);
    let added = 0;
    let skipped = 0;

    for (const item of items) {
      const result = await insertItem(source, item, attemptedAt);
      if (result === "added") added += 1;
      else skipped += 1;
    }

    await prisma.newsSource.update({
      where: { id: source.id },
      data: {
        lastAttemptAt: attemptedAt,
        lastSuccessAt: attemptedAt,
        lastError: null,
      },
    });

    return { added, skipped };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message.slice(0, 300)
        : "Не удалось загрузить источник.";

    await prisma.newsSource.update({
      where: { id: source.id },
      data: {
        lastAttemptAt: attemptedAt,
        lastError: message,
      },
    });

    return { added: 0, skipped: 0, error: message };
  }
}

/** Загрузка RSS по кнопке. Сеть параллельно; каждый источник коммитится отдельно. */
export async function ingestFeeds(): Promise<RefreshFeedsResult> {
  const lastSuccess = await lastGlobalSuccessAt();
  if (
    lastSuccess &&
    Date.now() - lastSuccess.getTime() < FEED_THROTTLE_MS
  ) {
    return {
      added: 0,
      skippedDuplicates: 0,
      failures: [],
      throttled: true,
    };
  }

  const sources = await ensureSources();
  const byUrl = new Map(sources.map((row) => [row.feedUrl, row]));
  const started = Date.now();

  const outcomes = await Promise.all(
    FEED_CATALOG.map(async (feed) => {
      const remaining = FEED_TOTAL_BUDGET_MS - (Date.now() - started);
      const source = byUrl.get(feed.feedUrl);
      if (!source) {
        return {
          added: 0,
          skipped: 0,
          error: "Источник не найден в базе.",
          sourceName: feed.name,
        };
      }

      if (remaining <= 0) {
        return {
          added: 0,
          skipped: 0,
          error: "Превышено общее время обновления.",
          sourceName: feed.name,
        };
      }

      const result = await ingestSource(source, feed, remaining);
      return { ...result, sourceName: feed.name };
    }),
  );

  let added = 0;
  let skippedDuplicates = 0;
  const failures: RefreshFeedsResult["failures"] = [];

  for (const outcome of outcomes) {
    added += outcome.added;
    skippedDuplicates += outcome.skipped;
    if (outcome.error) {
      failures.push({ sourceName: outcome.sourceName, message: outcome.error });
    }
  }

  return {
    added,
    skippedDuplicates,
    failures,
    throttled: false,
  };
}
