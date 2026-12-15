import "dotenv/config";
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import { REASON_SAVE } from "@/features/adaptation/domain/reasons";
import { recordArticleSignalForUser } from "@/features/news/server/articles";
import { reserveArticleUrl } from "@/features/news/domain/reserve";
import { prisma } from "@/server/db";

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

async function demoUser() {
  return prisma.user.findUniqueOrThrow({ where: { email: demoEmail() } });
}

async function technologyArticle() {
  return prisma.newsArticle.findUniqueOrThrow({
    where: { canonicalUrl: reserveArticleUrl("technology", 1) },
  });
}

async function restoreProbe(userId: string, articleId: string) {
  await prisma.$transaction([
    prisma.adaptationLog.deleteMany({
      where: {
        userId,
        articleId,
        signal: { in: ["OPEN", "READ", "SAVE", "UNSAVE", "HIDE", "UNHIDE"] },
      },
    }),
    prisma.userInteraction.deleteMany({
      where: { userId, articleId },
    }),
    prisma.articleState.deleteMany({
      where: { userId, articleId },
    }),
    prisma.userPreference.upsert({
      where: {
        userId_categoryId: { userId, categoryId: "technology" },
      },
      create: { userId, categoryId: "technology", weight: WEIGHT_INITIAL },
      update: { weight: WEIGHT_INITIAL },
    }),
  ]);
}

describe("сигнал статьи и вес", { concurrency: 1 }, () => {
  after(async () => {
    const user = await prisma.user.findUnique({ where: { email: demoEmail() } });
    if (user) {
      const article = await prisma.newsArticle.findUnique({
        where: { canonicalUrl: reserveArticleUrl("technology", 1) },
      });
      if (article) await restoreProbe(user.id, article.id);
    }
    await prisma.$disconnect();
  });

  it("SAVE меняет вес и пишет журнал с appliedDelta 180", async () => {
    const user = await demoUser();
    const article = await technologyArticle();
    await restoreProbe(user.id, article.id);

    const result = await recordArticleSignalForUser(
      user.id,
      user.timezone,
      article.id,
      "SAVE",
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.data.state.saved, true);
    assert.ok(result.data.weightChange);
    assert.equal(result.data.weightChange?.oldWeight, WEIGHT_INITIAL);
    assert.equal(result.data.weightChange?.newWeight, 1180);
    assert.equal(result.data.weightChange?.reason, REASON_SAVE);

    const preference = await prisma.userPreference.findUniqueOrThrow({
      where: {
        userId_categoryId: { userId: user.id, categoryId: "technology" },
      },
    });
    assert.equal(preference.weight, 1180);

    const log = await prisma.adaptationLog.findFirst({
      where: {
        userId: user.id,
        articleId: article.id,
        signal: "SAVE",
      },
      orderBy: { createdAt: "desc" },
    });
    assert.ok(log);
    assert.equal(log.appliedDelta, 180);
    assert.equal(log.oldWeight, WEIGHT_INITIAL);
    assert.equal(log.newWeight, 1180);
  });

  it("повторный OPEN не добавляет вторую строку журнала весов", async () => {
    const user = await demoUser();
    const article = await technologyArticle();
    await restoreProbe(user.id, article.id);

    const first = await recordArticleSignalForUser(
      user.id,
      user.timezone,
      article.id,
      "OPEN",
    );
    assert.equal(first.ok, true);
    if (!first.ok) return;
    assert.ok(first.data.weightChange);

    const second = await recordArticleSignalForUser(
      user.id,
      user.timezone,
      article.id,
      "OPEN",
    );
    assert.equal(second.ok, true);
    if (!second.ok) return;
    assert.equal(second.data.weightChange, null);

    const logs = await prisma.adaptationLog.findMany({
      where: {
        userId: user.id,
        articleId: article.id,
        signal: "OPEN",
      },
    });
    assert.equal(logs.length, 1);

    const interactions = await prisma.userInteraction.count({
      where: { userId: user.id, articleId: article.id, signal: "OPEN" },
    });
    assert.equal(interactions, 2);
  });
});
