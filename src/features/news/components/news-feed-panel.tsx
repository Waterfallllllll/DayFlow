"use client";

import Link from "next/link";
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
import { formatPublishedAt, type TimeZoneId } from "@/features/calendar/domain/time";
import { ArticleRow } from "@/features/news/components/article-row";
import { savedArticles, visibleFeed } from "@/features/news/domain/feed";
import {
  INITIAL_WEIGHT_LABEL,
  NEWS_CATEGORY_LABEL,
} from "@/features/news/domain/labels";
import { previewArticles } from "@/features/news/preview";
import {
  EMPTY_ARTICLE_FLAGS,
  NEWS_CATEGORY_KEYS,
  type ArticleFlags,
  type NewsArticleDraft,
  type NewsCategory,
} from "@/features/news/types";

const REFRESH_COOLDOWN_MS = 60_000;
const REFRESH_PENDING_MS = 600;

const chipClassName =
  "inline-flex h-7 cursor-pointer items-center rounded-sm px-2 text-caption";

export function NewsFeedPanel({
  className,
  timeZone,
  nowIso,
}: {
  className: string;
  timeZone: TimeZoneId;
  nowIso: string;
}) {
  const [articles] = useState<NewsArticleDraft[]>(() => previewArticles(nowIso));
  const [flags, setFlags] = useState<Record<string, ArticleFlags>>({});
  const [category, setCategory] = useState<NewsCategory | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const refreshedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  useEffect(() => {
    if (!refreshing) return;
    const timer = window.setTimeout(() => {
      refreshedAt.current = Date.now();
      setRefreshing(false);
      toast("Добавлено 0. Ошибок источников: 0");
    }, REFRESH_PENDING_MS);
    return () => window.clearTimeout(timer);
  }, [refreshing]);

  const excluded = (id: string) => {
    const articleFlags = flags[id];
    return Boolean(articleFlags?.saved || articleFlags?.hidden);
  };
  const feed = visibleFeed(articles, excluded);
  const shown = category
    ? feed.filter((article) => article.category === category)
    : feed;
  const saved = savedArticles(
    articles,
    (id) => Boolean(flags[id]?.saved) && !flags[id]?.hidden,
  );

  function articleFlags(id: string): ArticleFlags {
    return flags[id] ?? EMPTY_ARTICLE_FLAGS;
  }

  function patchFlags(id: string, patch: Partial<ArticleFlags>) {
    setFlags((current) => {
      const previous = current[id] ?? EMPTY_ARTICLE_FLAGS;
      return { ...current, [id]: { ...previous, ...patch } };
    });
  }

  function refresh() {
    if (refreshing) return;
    const now = Date.now();
    if (
      refreshedAt.current !== null &&
      now - refreshedAt.current < REFRESH_COOLDOWN_MS
    ) {
      toast("Лента только что обновлялась");
      return;
    }
    setRefreshing(true);
  }

  function hide(id: string) {
    const previous = articleFlags(id);
    patchFlags(id, { hidden: true });
    toast("Материал скрыт", {
      duration: 8000,
      action: {
        label: "Отменить",
        onClick: () => {
          setFlags((current) => ({ ...current, [id]: previous }));
          setFlashId(id);
        },
      },
    });
  }

  function toggleSaved(id: string) {
    const nextSaved = !articleFlags(id).saved;
    patchFlags(id, { saved: nextSaved });
    setFlashId(id);
  }

  return (
    <section aria-labelledby="news-heading" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="news-heading" className="text-zone-title">
          Новости
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" pending={refreshing} onClick={refresh}>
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
                      flags={articleFlags(article.id)}
                      weightLabel={INITIAL_WEIGHT_LABEL}
                      publishedLabel={formatPublishedAt(
                        article.publishedAt,
                        nowIso,
                        timeZone,
                      )}
                      flash={flashId === article.id}
                      onOpen={() => patchFlags(article.id, { opened: true })}
                      onRead={() => patchFlags(article.id, { read: true })}
                      onToggleSaved={() => toggleSaved(article.id)}
                      onHide={() => hide(article.id)}
                    />
                  ))}
                </ul>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className={zoneScrollClassName}>
        <div role="group" aria-label="Фильтр по категории" className="mt-4 flex flex-wrap gap-2">
          {NEWS_CATEGORY_KEYS.map((key) => {
            const pressed = category === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={pressed}
                className={cn(
                  chipClassName,
                  pressed ? "bg-surface-active text-on-surface" : "bg-neutral text-muted",
                )}
                onClick={() => setCategory(pressed ? null : key)}
              >
                {NEWS_CATEGORY_LABEL[key]}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-meta text-muted">Фильтр не меняет предпочтения</p>
        {category && shown.length === 0 ? (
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
                flags={articleFlags(article.id)}
                weightLabel={INITIAL_WEIGHT_LABEL}
                publishedLabel={formatPublishedAt(article.publishedAt, nowIso, timeZone)}
                flash={flashId === article.id}
                onOpen={() => patchFlags(article.id, { opened: true })}
                onRead={() => patchFlags(article.id, { read: true })}
                onToggleSaved={() => toggleSaved(article.id)}
                onHide={() => hide(article.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
