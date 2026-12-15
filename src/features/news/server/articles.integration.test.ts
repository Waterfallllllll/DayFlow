import { afterAll, describe, expect, it } from "vitest";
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

describe("сигнал статьи и вес", () => {
  afterAll(async () => {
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
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.state.saved).toBe(true);
    expect(result.data.weightChange).toBeTruthy();
    expect(result.data.weightChange?.oldWeight).toBe(WEIGHT_INITIAL);
    expect(result.data.weightChange?.newWeight).toBe(1180);
    expect(result.data.weightChange?.reason).toBe(REASON_SAVE);

    const preference = await prisma.userPreference.findUniqueOrThrow({
      where: {
        userId_categoryId: { userId: user.id, categoryId: "technology" },
      },
    });
    expect(preference.weight).toBe(1180);

    const log = await prisma.adaptationLog.findFirst({
      where: {
        userId: user.id,
        articleId: article.id,
        signal: "SAVE",
      },
      orderBy: { createdAt: "desc" },
    });
    expect(log).not.toBeNull();
    if (!log) return;
    expect(log.appliedDelta).toBe(180);
    expect(log.oldWeight).toBe(WEIGHT_INITIAL);
    expect(log.newWeight).toBe(1180);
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
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.data.weightChange).toBeTruthy();

    const second = await recordArticleSignalForUser(
      user.id,
      user.timezone,
      article.id,
      "OPEN",
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.data.weightChange).toBe(null);

    const logs = await prisma.adaptationLog.findMany({
      where: {
        userId: user.id,
        articleId: article.id,
        signal: "OPEN",
      },
    });
    expect(logs.length).toBe(1);

    const interactions = await prisma.userInteraction.count({
      where: { userId: user.id, articleId: article.id, signal: "OPEN" },
    });
    expect(interactions).toBe(2);
  });
});
