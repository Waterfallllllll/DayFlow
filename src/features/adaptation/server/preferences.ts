import "server-only";

import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import { REASON_MANUAL } from "@/features/adaptation/domain/reasons";
import {
  applyManualSignal,
  applyResetSignal,
} from "@/features/adaptation/server/apply-user-signal";
import type { WeightChangeResult } from "@/features/adaptation/types";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import { NEWS_CATEGORY_KEYS, type NewsCategory } from "@/features/news/types";
import { actionOk, type ActionResult } from "@/server/result";
import { prisma } from "@/server/db";

function isCategory(value: string): value is NewsCategory {
  return (NEWS_CATEGORY_KEYS as readonly string[]).includes(value);
}

async function loadWeight(userId: string, categoryId: string): Promise<number> {
  const row = await prisma.userPreference.findUnique({
    where: { userId_categoryId: { userId, categoryId } },
    select: { weight: true },
  });
  return row?.weight ?? WEIGHT_INITIAL;
}

export async function setCategoryWeightRecord(
  userId: string,
  categoryId: NewsCategory,
  weight: number,
): Promise<ActionResult<WeightChangeResult>> {
  const current = await loadWeight(userId, categoryId);
  if (current === weight) {
    return actionOk({
      categoryId,
      categoryTitle: NEWS_CATEGORY_LABEL[categoryId],
      oldWeight: current,
      newWeight: current,
      reason: REASON_MANUAL,
      clip: "NONE",
    });
  }

  const change = await prisma.$transaction(async (tx) =>
    applyManualSignal(tx, {
      userId,
      categoryId,
      currentWeight: current,
      nextWeight: weight,
    }),
  );

  if (!change) {
    return actionOk({
      categoryId,
      categoryTitle: NEWS_CATEGORY_LABEL[categoryId],
      oldWeight: current,
      newWeight: current,
      reason: REASON_MANUAL,
      clip: "NONE",
    });
  }

  return actionOk({
    categoryId,
    categoryTitle: NEWS_CATEGORY_LABEL[categoryId],
    oldWeight: change.oldWeight,
    newWeight: change.newWeight,
    reason: change.reason,
    clip: change.clip,
  });
}

export async function resetAdaptationRecord(
  userId: string,
): Promise<ActionResult<{ resetCount: number }>> {
  const rows = await prisma.userPreference.findMany({
    where: { userId },
    select: { categoryId: true, weight: true },
  });

  const byCategory = new Map(
    rows
      .filter((row) => isCategory(row.categoryId))
      .map((row) => [row.categoryId, row.weight]),
  );

  const resetCount = await prisma.$transaction(async (tx) => {
    let count = 0;

    for (const categoryId of NEWS_CATEGORY_KEYS) {
      const current = byCategory.get(categoryId) ?? WEIGHT_INITIAL;
      const change = await applyResetSignal(tx, {
        userId,
        categoryId,
        currentWeight: current,
      });
      if (change) count += 1;
    }

    // Категории без строки предпочтения тоже получают 1000 после сброса.
    for (const categoryId of NEWS_CATEGORY_KEYS) {
      if (byCategory.has(categoryId)) continue;
      await tx.userPreference.create({
        data: { userId, categoryId, weight: WEIGHT_INITIAL },
      });
    }

    return count;
  });

  return actionOk({ resetCount });
}

export async function ensurePreferences(userId: string): Promise<void> {
  const existing = await prisma.userPreference.findMany({
    where: { userId },
    select: { categoryId: true },
  });
  const known = new Set(existing.map((row) => row.categoryId));
  const missing = NEWS_CATEGORY_KEYS.filter((id) => !known.has(id));
  if (missing.length === 0) return;

  await prisma.userPreference.createMany({
    data: missing.map((categoryId) => ({
      userId,
      categoryId,
      weight: WEIGHT_INITIAL,
    })),
    skipDuplicates: true,
  });
}
