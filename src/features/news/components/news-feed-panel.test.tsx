import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { weightToast } from "@/features/adaptation/domain/weight";
import { REASON_SAVE } from "@/features/adaptation/domain/reasons";
import { NewsFeedPanel } from "@/features/news/components/news-feed-panel";
import type { CategoryWeights, NewsFeedItem } from "@/features/news/types";
import { EMPTY_ARTICLE_FLAGS } from "@/features/news/types";

const recordArticleSignal = vi.fn();
const toast = vi.fn();

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/features/news/server/actions", () => ({
  recordArticleSignal: (...args: unknown[]) => recordArticleSignal(...args),
  refreshFeeds: vi.fn(),
}));

vi.mock("@/components/ui/sonner", () => ({
  toast: (...args: unknown[]) => toast(...args),
}));

const weights: CategoryWeights = {
  technology: 1000,
  science: 1000,
  business: 1000,
  culture: 1000,
  sports: 1000,
  world: 1000,
  health: 1000,
};

const article: NewsFeedItem = {
  id: "article-1",
  title: "Новый релиз",
  summary: "Кратко о релизе",
  category: "technology",
  source: "Habr",
  url: "https://example.com/tech/1",
  publishedAt: "2026-06-10T10:00:00.000Z",
  flags: EMPTY_ARTICLE_FLAGS,
};

describe("NewsFeedPanel", () => {
  beforeEach(() => {
    recordArticleSignal.mockReset();
    toast.mockReset();
  });

  it("тост веса содержит старое и новое значение из ответа действия", async () => {
    const user = userEvent.setup();
    recordArticleSignal.mockResolvedValue({
      ok: true,
      data: {
        state: { ...EMPTY_ARTICLE_FLAGS, saved: true },
        weightChange: {
          categoryTitle: "Технологии",
          oldWeight: 1000,
          newWeight: 1180,
          reason: REASON_SAVE,
          clip: "NONE",
        },
      },
    });

    render(
      <NewsFeedPanel
        className=""
        timeZone="Europe/Moscow"
        nowIso="2026-06-10T12:00:00.000Z"
        items={[article]}
        saved={[]}
        weights={weights}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Сохранить" }));

    const expected = weightToast("Технологии", 1000, 1180, REASON_SAVE);
    await waitFor(() => {
      expect(toast).toHaveBeenCalled();
    });
    expect(toast.mock.calls[0]?.[0]).toBe(expected);
    expect(expected).toContain("1,00 → 1,18");
  });
});
