import "server-only";

import { io } from "next/cache";
import {
  CANDIDATE_POOL,
  JOURNAL_LIMIT,
  WEIGHT_INITIAL,
} from "@/features/adaptation/domain/constants";

/** Тот же запас, что у ленты: скрытые/сохранённые отсекаются до сравнения. */
const COMPARISON_SCAN_LIMIT = CANDIDATE_POOL * 2;
import { ensurePreferences } from "@/features/adaptation/server/preferences";
import type {
  AdaptationArticle,
  AdaptationCounter,
  AdaptationSnapshot,
  ArticleMark,
  JournalEntry,
} from "@/features/adaptation/types";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import { NEWS_CATEGORY_KEYS, type NewsCategory } from "@/features/news/types";
import { prisma } from "@/server/db";
import { getDemoUser } from "@/server/user/get-demo-user";

function isCategory(value: string): value is NewsCategory {
  return (NEWS_CATEGORY_KEYS as readonly string[]).includes(value);
}

const COUNTER_ORDER = [
  { id: "open" as const, signal: "OPEN" as const, label: "Открыто" },
  { id: "read" as const, signal: "READ" as const, label: "Прочитано" },
  { id: "save" as const, signal: "SAVE" as const, label: "Сохранено" },
  { id: "hide" as const, signal: "HIDE" as const, label: "Скрыто" },
];

export async function loadAdaptationSnapshot(
  userId: string,
  timeZone: string,
): Promise<AdaptationSnapshot> {
  await ensurePreferences(userId);
  const now = new Date();

  const [preferences, logs, interactions, articles] = await Promise.all([
    prisma.userPreference.findMany({
      where: { userId },
      select: { categoryId: true, weight: true },
    }),
    prisma.adaptationLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: JOURNAL_LIMIT,
      select: {
        id: true,
        createdAt: true,
        categoryId: true,
        oldWeight: true,
        newWeight: true,
        reason: true,
      },
    }),
    prisma.userInteraction.groupBy({
      by: ["signal"],
      where: {
        userId,
        signal: { in: ["OPEN", "READ", "SAVE", "HIDE"] },
      },
      _count: { _all: true },
    }),
    prisma.newsArticle.findMany({
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      take: COMPARISON_SCAN_LIMIT,
      select: {
        id: true,
        title: true,
        categoryId: true,
        publishedAt: true,
        origin: true,
        states: {
          where: { userId },
          take: 1,
          select: {
            readAt: true,
            savedAt: true,
            hiddenAt: true,
          },
        },
      },
    }),
  ]);

  const weights = Object.fromEntries(
    NEWS_CATEGORY_KEYS.map((id) => [id, WEIGHT_INITIAL]),
  ) as Record<string, number>;

  for (const row of preferences) {
    if (isCategory(row.categoryId)) weights[row.categoryId] = row.weight;
  }

  const journal: JournalEntry[] = logs
    .filter((row) => isCategory(row.categoryId))
    .map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      categoryId: row.categoryId,
      oldWeight: row.oldWeight,
      newWeight: row.newWeight,
      reason: row.reason,
    }));

  const countBySignal = new Map(
    interactions.map((row) => [row.signal, row._count._all]),
  );

  const counters: AdaptationCounter[] = COUNTER_ORDER.map((item) => ({
    id: item.id,
    label: item.label,
    value: countBySignal.get(item.signal) ?? 0,
  }));

  const adaptationArticles: AdaptationArticle[] = [];
  const marks: Record<string, ArticleMark> = {};

  for (const row of articles) {
    if (!isCategory(row.categoryId)) continue;
    adaptationArticles.push({
      id: row.id,
      title: row.title,
      categoryId: row.categoryId,
      publishedAt: row.publishedAt.toISOString(),
      seed: row.origin === "SEED",
    });
    const state = row.states[0];
    marks[row.id] = {
      read: Boolean(state?.readAt),
      saved: Boolean(state?.savedAt),
      hidden: Boolean(state?.hiddenAt),
    };
  }

  return {
    categories: NEWS_CATEGORY_KEYS.map((id) => ({
      id,
      title: NEWS_CATEGORY_LABEL[id],
    })),
    weights,
    articles: adaptationArticles,
    marks,
    journal,
    counters,
    nowIso: now.toISOString(),
    timeZone,
  };
}

export async function getAdaptationSnapshot(): Promise<AdaptationSnapshot> {
  await io();
  const user = await getDemoUser();
  return loadAdaptationSnapshot(user.id, user.timezone);
}
