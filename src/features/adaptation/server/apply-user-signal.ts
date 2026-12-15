import "server-only";

import {
  applyManualWeight,
  applyResetWeight,
  applySignal,
  type AppliedSignal,
  type ArticleSignal,
} from "@/features/adaptation/domain/signal";
import type { PrismaTx } from "@/server/db";

async function writePreferenceAndLog(
  tx: PrismaTx,
  input: {
    userId: string;
    categoryId: string;
    articleId?: string | null;
    signal: ArticleSignal | "MANUAL" | "RESET";
    change: AppliedSignal;
  },
): Promise<AppliedSignal> {
  const { change } = input;

  if (change.appliedDelta !== 0) {
    await tx.userPreference.upsert({
      where: {
        userId_categoryId: {
          userId: input.userId,
          categoryId: input.categoryId,
        },
      },
      create: {
        userId: input.userId,
        categoryId: input.categoryId,
        weight: change.newWeight,
      },
      update: { weight: change.newWeight },
    });
  }

  await tx.adaptationLog.create({
    data: {
      userId: input.userId,
      categoryId: input.categoryId,
      articleId: input.articleId ?? null,
      signal: input.signal,
      oldWeight: change.oldWeight,
      newWeight: change.newWeight,
      appliedDelta: change.appliedDelta,
      reason: change.reason,
      clip: change.clip,
    },
  });

  return change;
}

/**
 * Шаг веса по жесту статьи. Вызывается внутри транзакции новостей.
 * Журнал пишется даже при нулевой дельте из-за суточного лимита или границы.
 */
export async function applyUserSignal(
  tx: PrismaTx,
  input: {
    userId: string;
    categoryId: string;
    categoryTitle: string;
    signal: ArticleSignal;
    articleId: string;
    currentWeight: number;
    spentToday: number;
  },
): Promise<AppliedSignal> {
  const change = applySignal({
    signal: input.signal,
    weight: input.currentWeight,
    spentToday: input.spentToday,
    categoryTitle: input.categoryTitle,
  });

  return writePreferenceAndLog(tx, {
    userId: input.userId,
    categoryId: input.categoryId,
    articleId: input.articleId,
    signal: input.signal,
    change,
  });
}

/** Ручная установка веса. Суточный лимит не применяется. */
export async function applyManualSignal(
  tx: PrismaTx,
  input: {
    userId: string;
    categoryId: string;
    currentWeight: number;
    nextWeight: number;
  },
): Promise<AppliedSignal | null> {
  const change = applyManualWeight(input.currentWeight, input.nextWeight);
  if (change.appliedDelta === 0) return null;

  return writePreferenceAndLog(tx, {
    userId: input.userId,
    categoryId: input.categoryId,
    signal: "MANUAL",
    change,
  });
}

/** Сброс одной категории к 1000. Без строки журнала, если вес уже начальный. */
export async function applyResetSignal(
  tx: PrismaTx,
  input: {
    userId: string;
    categoryId: string;
    currentWeight: number;
  },
): Promise<AppliedSignal | null> {
  const change = applyResetWeight(input.currentWeight);
  if (change.appliedDelta === 0) return null;

  return writePreferenceAndLog(tx, {
    userId: input.userId,
    categoryId: input.categoryId,
    signal: "RESET",
    change,
  });
}
