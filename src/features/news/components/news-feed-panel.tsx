"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/layout/empty-state";
import { zoneScrollClassName } from "@/components/layout/page-shell";
import { Button, buttonClassName } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/sonner";
import { formatMilliweight, weightToast } from "@/features/adaptation/domain/weight";
import { formatPublishedAt, type TimeZoneId } from "@/features/calendar/domain/time";
import { usePropState } from "@/features/habits/components/use-prop-state";
import { ArticleRow } from "@/features/news/components/article-row";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import {
  recordArticleSignal,
  refreshFeeds,
} from "@/features/news/server/actions";
import {
  NEWS_CATEGORY_KEYS,
  type ArticleFlags,
  type ArticleSignalResult,
  type CategoryWeights,
  type NewsCategory,
  type NewsFeedItem,
} from "@/features/news/types";

const ACTION_ERROR = "Не удалось выполнить действие. Повторите.";

const chipClassName =
  "inline-flex h-7 cursor-pointer items-center rounded-sm px-2 text-caption";

function byFreshness(left: NewsFeedItem, right: NewsFeedItem): number {
  const byTime = right.publishedAt.localeCompare(left.publishedAt);
  if (byTime !== 0) return byTime;
  return left.id.localeCompare(right.id);
}

function withFlags(article: NewsFeedItem, flags: ArticleFlags): NewsFeedItem {
  return { ...article, flags };
}

function syncLists(
  items: NewsFeedItem[],
  saved: NewsFeedItem[],
  article: NewsFeedItem,
  flags: ArticleFlags,
): { items: NewsFeedItem[]; saved: NewsFeedItem[] } {
  const next = withFlags(article, flags);
  const withoutItems = items.filter((row) => row.id !== article.id);
  const withoutSaved = saved.filter((row) => row.id !== article.id);

  if (flags.hidden) {
    return { items: withoutItems, saved: withoutSaved };
  }

  if (flags.saved) {
    return {
      items: withoutItems,
      saved: [next, ...withoutSaved].sort(byFreshness),
    };
  }

  return {
    items: [next, ...withoutItems].sort(byFreshness).slice(0, 12),
    saved: withoutSaved,
  };
}

export function NewsFeedPanel({
  className,
  timeZone,
  nowIso,
  items: initialItems,
  saved: initialSaved,
  weights: initialWeights,
}: {
  className: string;
  timeZone: TimeZoneId;
  nowIso: string;
  items: NewsFeedItem[];
  saved: NewsFeedItem[];
  weights: CategoryWeights;
}) {
  const router = useRouter();
  const [items, setItems] = usePropState(initialItems);
  const [saved, setSaved] = usePropState(initialSaved);
  const [weights] = usePropState(initialWeights);
  const [category, setCategory] = useState<NewsCategory | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const pending = useRef(new Set<string>());
  const itemsRef = useRef(items);
  const savedRef = useRef(saved);
  const hiddenRef = useRef(new Map<string, NewsFeedItem>());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    savedRef.current = saved;
  }, [saved]);

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  const shown = category
    ? items.filter((article) => article.category === category)
    : items;

  function findArticle(id: string): NewsFeedItem | undefined {
    return (
      itemsRef.current.find((article) => article.id === id) ??
      savedRef.current.find((article) => article.id === id) ??
      hiddenRef.current.get(id)
    );
  }

  function writeLists(nextItems: NewsFeedItem[], nextSaved: NewsFeedItem[]) {
    itemsRef.current = nextItems;
    savedRef.current = nextSaved;
    setItems(nextItems);
    setSaved(nextSaved);
  }

  function explainWeight(change: NonNullable<ArticleSignalResult["weightChange"]>) {
    toast(
      weightToast(
        change.categoryTitle,
        change.oldWeight,
        change.newWeight,
        change.reason,
      ),
      {
        action: {
          label: "Подробнее",
          onClick: () => router.push("/adaptation"),
        },
      },
    );
  }

  async function applySignal(
    id: string,
    signal: "OPEN" | "READ" | "SAVE" | "UNSAVE" | "HIDE" | "UNHIDE",
    optimistic: ArticleFlags,
    restoreSaved = false,
  ): Promise<boolean> {
    if (pending.current.has(`${id}:${signal}`)) return false;
    const article = findArticle(id);
    if (!article) return false;

    const previousItems = itemsRef.current;
    const previousSaved = savedRef.current;
    pending.current.add(`${id}:${signal}`);

    const optimisticLists = syncLists(
      previousItems,
      previousSaved,
      article,
      optimistic,
    );
    writeLists(optimisticLists.items, optimisticLists.saved);

    const result = await recordArticleSignal({
      articleId: id,
      signal,
      restoreSaved,
    });
    pending.current.delete(`${id}:${signal}`);

    if (!result.ok) {
      writeLists(previousItems, previousSaved);
      toast(result.error.message || ACTION_ERROR);
      return false;
    }

    const confirmed = syncLists(
      previousItems,
      previousSaved,
      article,
      result.data.state,
    );
    writeLists(confirmed.items, confirmed.saved);

    if (result.data.weightChange) {
      explainWeight(result.data.weightChange);
    }
    return true;
  }

  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    const result = await refreshFeeds();
    setRefreshing(false);

    if (!result.ok) {
      toast(result.error.message || ACTION_ERROR);
      return;
    }

    if (result.data.throttled) {
      toast("Лента только что обновлялась");
      return;
    }

    const failed = result.data.failures.length;
    toast(`Добавлено ${result.data.added}. Ошибок источников: ${failed}`);
    if (failed > 0) {
      toast(
        result.data.failures
          .map((row) => `${row.sourceName}: ${row.message}`)
          .join(" · "),
      );
    }
  }

  async function openArticle(id: string): Promise<boolean> {
    const article = findArticle(id);
    if (!article) return false;
    if (article.flags.opened) return true;
    return applySignal(id, "OPEN", { ...article.flags, opened: true });
  }

  async function markRead(id: string) {
    const article = findArticle(id);
    if (!article || article.flags.read) return;
    await applySignal(id, "READ", { ...article.flags, read: true });
  }

  async function toggleSaved(id: string) {
    const article = findArticle(id);
    if (!article) return;
    const nextSaved = !article.flags.saved;
    const ok = await applySignal(
      id,
      nextSaved ? "SAVE" : "UNSAVE",
      { ...article.flags, saved: nextSaved, hidden: false },
    );
    if (ok) setFlashId(id);
  }

  async function undoHide(id: string, previous: ArticleFlags) {
    const article = hiddenRef.current.get(id);
    if (!article) return;
    const ok = await applySignal(
      id,
      "UNHIDE",
      { ...previous, hidden: false },
      previous.saved,
    );
    if (!ok) return;
    hiddenRef.current.delete(id);
    setFlashId(id);
  }

  async function hide(id: string) {
    const article = findArticle(id);
    if (!article || article.flags.hidden) return;
    const previous = article.flags;
    hiddenRef.current.set(id, article);
    const ok = await applySignal(id, "HIDE", {
      ...article.flags,
      hidden: true,
      saved: false,
    });
    if (!ok) {
      hiddenRef.current.delete(id);
      return;
    }
    toast("Материал скрыт", {
      duration: 8000,
      action: {
        label: "Отменить",
        onClick: () => {
          void undoHide(id, previous);
        },
      },
    });
  }

  return (
    <section aria-labelledby="news-heading" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="news-heading" className="text-zone-title">
          Новости
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            pending={refreshing}
            onClick={() => {
              void refresh();
            }}
          >
            <span className="grid">
              <span
                className={cn("col-start-1 row-start-1", refreshing && "invisible")}
                aria-hidden={refreshing}
              >
                Обновить ленту
              </span>
              <span
                className={cn("col-start-1 row-start-1", !refreshing && "invisible")}
                aria-hidden={!refreshing}
              >
                Обновление…
              </span>
            </span>
          </Button>
          <Sheet>
            <SheetTrigger className={buttonClassName("secondary")}>
              Сохранённые
            </SheetTrigger>
            <SheetContent aria-describedby={undefined}>
              <SheetTitle>Сохранённые</SheetTitle>
              {saved.length === 0 ? (
                <p className="text-body text-muted">Сохранённых материалов нет.</p>
              ) : (
                <ul>
                  {saved.map((article) => (
                    <ArticleRow
                      key={article.id}
                      article={article}
                      flags={article.flags}
                      weightLabel={formatMilliweight(weights[article.category])}
                      publishedLabel={formatPublishedAt(
                        article.publishedAt,
                        nowIso,
                        timeZone,
                      )}
                      flash={flashId === article.id}
                      onOpen={() => openArticle(article.id)}
                      onRead={() => {
                        void markRead(article.id);
                      }}
                      onToggleSaved={() => {
                        void toggleSaved(article.id);
                      }}
                      onHide={() => {
                        void hide(article.id);
                      }}
                    />
                  ))}
                </ul>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className={zoneScrollClassName}>
        <div
          role="group"
          aria-label="Фильтр по категории"
          className="mt-4 flex flex-wrap gap-2"
        >
          {NEWS_CATEGORY_KEYS.map((key) => {
            const pressed = category === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={pressed}
                className={cn(
                  chipClassName,
                  pressed
                    ? "bg-surface-active text-on-surface"
                    : "bg-neutral text-muted",
                )}
                onClick={() => setCategory(pressed ? null : key)}
              >
                {NEWS_CATEGORY_LABEL[key]}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-meta text-muted">Фильтр не меняет предпочтения</p>
        {items.length === 0 ? (
          <EmptyState
            message="В ленте пока нет материалов."
            action={
              <Button
                variant="secondary"
                pending={refreshing}
                onClick={() => {
                  void refresh();
                }}
              >
                Обновить ленту
              </Button>
            }
          />
        ) : category && shown.length === 0 ? (
          <EmptyState
            message="В текущей подборке нет материалов этой категории."
            action={
              <Button variant="secondary" asChild>
                <Link href="/adaptation">Посмотреть предпочтения</Link>
              </Button>
            }
          />
        ) : (
          <ul className="mt-2">
            {shown.map((article) => (
              <ArticleRow
                key={article.id}
                article={article}
                flags={article.flags}
                weightLabel={formatMilliweight(weights[article.category])}
                publishedLabel={formatPublishedAt(
                  article.publishedAt,
                  nowIso,
                  timeZone,
                )}
                flash={flashId === article.id}
                onOpen={() => openArticle(article.id)}
                onRead={() => {
                  void markRead(article.id);
                }}
                onToggleSaved={() => {
                  void toggleSaved(article.id);
                }}
                onHide={() => {
                  void hide(article.id);
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
