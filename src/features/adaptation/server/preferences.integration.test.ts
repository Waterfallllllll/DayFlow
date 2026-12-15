import "dotenv/config";
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import { REASON_MANUAL } from "@/features/adaptation/domain/reasons";
import {
  resetAdaptationRecord,
  setCategoryWeightRecord,
} from "@/features/adaptation/server/preferences";
import { prisma } from "@/server/db";

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

async function demoUser() {
  return prisma.user.findUniqueOrThrow({ where: { email: demoEmail() } });
}

async function restoreTech(userId: string) {
  await prisma.$transaction([
    prisma.adaptationLog.deleteMany({
      where: { userId, categoryId: "technology", signal: { in: ["MANUAL", "RESET"] } },
    }),
    prisma.userPreference.upsert({
      where: {
        userId_categoryId: { userId, categoryId: "technology" },
      },
      create: { userId, categoryId: "technology", weight: WEIGHT_INITIAL },
      update: { weight: WEIGHT_INITIAL },
    }),
  ]);

  const preference = await prisma.userPreference.findUniqueOrThrow({
    where: {
      userId_categoryId: { userId, categoryId: "technology" },
    },
  });
  assert.equal(preference.weight, WEIGHT_INITIAL);
}

describe("предпочтения персонализации", { concurrency: 1 }, () => {
  after(async () => {
    const user = await prisma.user.findUnique({ where: { email: demoEmail() } });
    if (user) await restoreTech(user.id);
    await prisma.$disconnect();
  });

  it("ползунок пишет вес и журнал MANUAL", async () => {
    const user = await demoUser();
    await restoreTech(user.id);

    const result = await setCategoryWeightRecord(user.id, "technology", 1200);
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.data.oldWeight, WEIGHT_INITIAL);
    assert.equal(result.data.newWeight, 1200);
    assert.equal(result.data.reason, REASON_MANUAL);

    const preference = await prisma.userPreference.findUniqueOrThrow({
      where: {
        userId_categoryId: { userId: user.id, categoryId: "technology" },
      },
    });
    assert.equal(preference.weight, 1200);

    const log = await prisma.adaptationLog.findFirst({
      where: {
        userId: user.id,
        categoryId: "technology",
        signal: "MANUAL",
      },
      orderBy: { createdAt: "desc" },
    });
    assert.ok(log);
    assert.equal(log.appliedDelta, 200);
    assert.equal(log.oldWeight, WEIGHT_INITIAL);
    assert.equal(log.newWeight, 1200);
  });

  it("сброс возвращает 1000 и пишет журнал только для изменённых", async () => {
    const user = await demoUser();
    await restoreTech(user.id);
    await setCategoryWeightRecord(user.id, "technology", 1200);

    const before = await prisma.adaptationLog.count({
      where: { userId: user.id, signal: "RESET" },
    });

    const result = await resetAdaptationRecord(user.id);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.ok(result.data.resetCount >= 1);

    const preference = await prisma.userPreference.findUniqueOrThrow({
      where: {
        userId_categoryId: { userId: user.id, categoryId: "technology" },
      },
    });
    assert.equal(preference.weight, WEIGHT_INITIAL);

    const after = await prisma.adaptationLog.count({
      where: { userId: user.id, signal: "RESET" },
    });
    assert.ok(after > before);

    const resetAgain = await resetAdaptationRecord(user.id);
    assert.equal(resetAgain.ok, true);
    if (!resetAgain.ok) return;
    assert.equal(resetAgain.data.resetCount, 0);
  });

  it("сброс ставит 1000 и не очищает ArticleState", async () => {
    const user = await demoUser();
    await restoreTech(user.id);

    const article = await prisma.newsArticle.findFirstOrThrow({
      where: { categoryId: "technology", origin: "SEED" },
      orderBy: { id: "asc" },
    });

    await prisma.articleState.upsert({
      where: {
        userId_articleId: { userId: user.id, articleId: article.id },
      },
      create: {
        userId: user.id,
        articleId: article.id,
        savedAt: new Date(),
        hiddenAt: new Date(),
      },
      update: {
        savedAt: new Date(),
        hiddenAt: new Date(),
      },
    });

    await setCategoryWeightRecord(user.id, "technology", 1500);
    const result = await resetAdaptationRecord(user.id);
    assert.equal(result.ok, true);
    if (!result.ok) return;

    const preference = await prisma.userPreference.findUniqueOrThrow({
      where: {
        userId_categoryId: { userId: user.id, categoryId: "technology" },
      },
    });
    assert.equal(preference.weight, WEIGHT_INITIAL);

    const state = await prisma.articleState.findUniqueOrThrow({
      where: {
        userId_articleId: { userId: user.id, articleId: article.id },
      },
    });
    assert.ok(state.savedAt);
    assert.ok(state.hiddenAt);

    await prisma.articleState.deleteMany({
      where: { userId: user.id, articleId: article.id },
    });
  });
});
