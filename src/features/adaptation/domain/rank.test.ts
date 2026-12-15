import { describe, expect, it } from "vitest";
import { WEIGHT_INITIAL } from "./constants";
import { rankArticles, type RankableArticle } from "./rank";

const NOW = "2026-06-11T12:00:00.000Z";
const FRESH = "2026-06-11T02:00:00.000Z"; // 10 часов назад

function article(
  id: string,
  categoryId: string,
  publishedAt = FRESH,
): RankableArticle {
  return {
    id,
    categoryId,
    publishedAt,
    read: false,
    hidden: false,
    saved: false,
    seed: true,
  };
}

describe("rankArticles", () => {
  it("после сохранения технологий и скрытия спорта бизнес обгоняет оставшийся спорт", () => {
    const pool = [
      article("t1", "technology"),
      article("s1", "sports"),
      article("s2", "sports"),
      article("b1", "business"),
    ];

    const afterSignals = rankArticles(
      pool.map((item) =>
        item.id === "s1" ? { ...item, hidden: true } : item,
      ),
      {
        technology: 1180,
        sports: 760,
        business: WEIGHT_INITIAL,
        science: WEIGHT_INITIAL,
        culture: WEIGHT_INITIAL,
        world: WEIGHT_INITIAL,
        health: WEIGHT_INITIAL,
      },
      NOW,
    );

    expect(afterSignals[0]?.id).toBe("t1");
    const sportsIndex = afterSignals.findIndex((item) => item.id === "s2");
    const businessIndex = afterSignals.findIndex((item) => item.id === "b1");
    expect(businessIndex >= 0).toBeTruthy();
    expect(sportsIndex >= 0).toBeTruthy();
    expect(businessIndex < sportsIndex).toBeTruthy();
    expect(!afterSignals.some((item) => item.id === "s1")).toBeTruthy();
  });

  it("не берёт больше пяти статей одной категории, пока хватает других", () => {
    const pool = [
      ...Array.from({ length: 8 }, (_, index) =>
        article(`tech-${String(index).padStart(2, "0")}`, "technology"),
      ),
      ...(["science", "business", "sports", "culture"] as const).flatMap((categoryId) =>
        Array.from({ length: 3 }, (_, index) =>
          article(`${categoryId}-${index}`, categoryId),
        ),
      ),
    ];

    const ranked = rankArticles(
      pool,
      {
        technology: 2000,
        business: WEIGHT_INITIAL,
        science: WEIGHT_INITIAL,
        culture: WEIGHT_INITIAL,
        sports: WEIGHT_INITIAL,
        world: WEIGHT_INITIAL,
        health: WEIGHT_INITIAL,
      },
      NOW,
    );

    expect(ranked.length).toBe(12);
    const techCount = ranked.filter((item) => item.categoryId === "technology").length;
    expect(techCount).toBe(5);
    expect(ranked.some((item) => item.categoryId === "science")).toBeTruthy();
    expect(ranked.some((item) => item.categoryId === "business")).toBeTruthy();
  });

  it("при равном счёте сортирует по дате и id", () => {
    const ranked = rankArticles(
      [
        article("b", "technology", "2026-06-11T02:00:00.000Z"),
        article("a", "technology", "2026-06-11T02:00:00.000Z"),
        article("c", "science", "2026-06-11T03:00:00.000Z"),
      ],
      {
        technology: WEIGHT_INITIAL,
        science: WEIGHT_INITIAL,
        business: WEIGHT_INITIAL,
        culture: WEIGHT_INITIAL,
        sports: WEIGHT_INITIAL,
        world: WEIGHT_INITIAL,
        health: WEIGHT_INITIAL,
      },
      NOW,
    );

    expect(ranked.map((item) => item.id)).toEqual(["c", "a", "b"],);
  });
});
