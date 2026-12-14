"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { formatPublishedAt, type TimeZoneId } from "@/features/calendar/domain/time";
import {
  COMPARISON_LIMIT,
  JOURNAL_LIMIT,
  WEIGHT_INITIAL,
} from "@/features/adaptation/domain/constants";
import { rankArticles } from "@/features/adaptation/domain/rank";
import { REASON_MANUAL, REASON_RESET } from "@/features/adaptation/domain/reasons";
import {
  weightChangeLabel,
  weightToast,
} from "@/features/adaptation/domain/weight";
import { WeightSlider } from "@/features/adaptation/components/weight-slider";
import {
  PREVIEW_COUNTERS,
  previewJournal,
  previewMarks,
  previewWeights,
} from "@/features/adaptation/preview";
import type {
  AdaptationArticle,
  AdaptationCategory,
  ArticleMark,
  JournalEntry,
} from "@/features/adaptation/types";

const PENDING_MS = 400;

const RULE =
  "Сохранение и чтение усиливают категорию, скрытие ослабляет. Один жест меняет вес ограниченно. За сутки категория сдвигается не больше чем на 0,80. Сброс возвращает 1,00.";

export function AdaptationBoard({
  categories,
  articles,
  nowIso,
  timeZone,
}: {
  categories: AdaptationCategory[];
  articles: AdaptationArticle[];
  nowIso: string;
  timeZone: TimeZoneId;
}) {
  const [weights, setWeights] = useState(() =>
    previewWeights(categories.map((category) => category.id)),
  );
  const [marks, setMarks] = useState<Record<string, ArticleMark>>(() =>
    previewMarks(articles),
  );
  const [journal, setJournal] = useState<JournalEntry[]>(() => previewJournal(nowIso));
  const [restoring, setRestoring] = useState(false);
  const restoreTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (restoreTimer.current !== null) window.clearTimeout(restoreTimer.current);
    },
    [],
  );

  const rankedNow = rankArticles(withMarks(articles, marks), weights, nowIso).slice(
    0,
    COMPARISON_LIMIT,
  );
  const initialWeights = Object.fromEntries(
    categories.map((category) => [category.id, WEIGHT_INITIAL]),
  );
  const rankedInitial = rankArticles(
    withMarks(articles, marks),
    initialWeights,
    nowIso,
  ).slice(0, COMPARISON_LIMIT);
  const titleById = new Map(categories.map((category) => [category.id, category.title]));

  function commitWeight(categoryId: string, next: number, previous: number): boolean {
    const title = titleById.get(categoryId);
    if (!title) return false;

    let changed = false;
    setWeights((current) => {
      if (current[categoryId] !== previous || current[categoryId] === next) return current;
      changed = true;
      return { ...current, [categoryId]: next };
    });
    if (!changed) return false;

    const createdAt = new Date().toISOString();
    setJournal((entries) =>
      [
        {
          id: `manual-${categoryId}-${createdAt}`,
          createdAt,
          categoryId,
          oldWeight: previous,
          newWeight: next,
          reason: REASON_MANUAL,
        },
        ...entries,
      ].slice(0, JOURNAL_LIMIT),
    );
    toast(weightToast(title, previous, next, REASON_MANUAL));
    return true;
  }

  function restoreHidden() {
    if (restoring) return;
    setRestoring(true);
    restoreTimer.current = window.setTimeout(() => {
      restoreTimer.current = null;
      setMarks((current) =>
        Object.fromEntries(
          Object.entries(current).map(([id, mark]) => [id, { ...mark, hidden: false }]),
        ),
      );
      setRestoring(false);
      toast("Скрытые материалы снова могут попасть в ленту. Веса не изменились.");
    }, PENDING_MS);
  }

  function resetWeights() {
    const createdAt = new Date().toISOString();
    let entries: JournalEntry[] = [];

    setWeights((current) => {
      entries = categories.flatMap((category) => {
        const oldWeight = current[category.id] ?? WEIGHT_INITIAL;
        if (oldWeight === WEIGHT_INITIAL) return [];

        return [
          {
            id: `reset-${category.id}-${createdAt}`,
            createdAt,
            categoryId: category.id,
            oldWeight,
            newWeight: WEIGHT_INITIAL,
            reason: REASON_RESET,
          },
        ];
      });

      return Object.fromEntries(
        categories.map((category) => [category.id, WEIGHT_INITIAL]),
      );
    });

    if (entries.length > 0) {
      setJournal((existing) => [...entries, ...existing].slice(0, JOURNAL_LIMIT));
    }
    toast("Предпочтения сброшены");
  }

  const shownJournal = journal.slice(0, JOURNAL_LIMIT);

  return (
    <div className="flex w-full flex-col gap-8">
      <p className="max-w-3xl text-body">{RULE}</p>

      <div role="group" aria-describedby="weight-baseline">
        <p id="weight-baseline" className="sr-only">
          Полоса от 0,20 до 2,50. Засечка отмечает начальный вес 1,00.
        </p>
        {categories.map((category) => (
          <WeightSlider
            key={category.id}
            title={category.title}
            weight={weights[category.id] ?? WEIGHT_INITIAL}
            onCommit={(next, previous) => commitWeight(category.id, next, previous)}
          />
        ))}
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PREVIEW_COUNTERS.map((counter) => (
          <div key={counter.id} className="min-w-0">
            <dt className="text-meta text-muted">{counter.label}</dt>
            <dd className="text-data-emphasis">{counter.value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="grid gap-6 md:grid-cols-2">
          <ComparisonList
            title="При ваших весах"
            articles={rankedNow}
            categoryTitle={(categoryId) => titleById.get(categoryId) ?? categoryId}
          />
          <ComparisonList
            title="При весе 1,00"
            articles={rankedInitial}
            categoryTitle={(categoryId) => titleById.get(categoryId) ?? categoryId}
          />
        </div>
        <p className="mt-3 text-meta text-muted">
          Это одни и те же материалы. Слева они стоят по вашим весам, справа — при весе
          1,00 у каждой категории.
        </p>
      </div>

      <section className="flex flex-col gap-1">
        <h2 className="text-zone-title">Журнал</h2>
        {shownJournal.length === 0 ? (
          <p className="text-body text-muted">
            Предпочтения ещё не менялись. Сохраните или скройте новость — здесь появится
            причина.
          </p>
        ) : (
          <ol>
            {shownJournal.map((entry) => (
              <li key={entry.id} className="border-b border-border py-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <time className="shrink-0 text-data" dateTime={entry.createdAt}>
                    {formatPublishedAt(entry.createdAt, nowIso, timeZone)}
                  </time>
                  <span className="shrink-0 text-row-title">
                    {titleById.get(entry.categoryId) ?? entry.categoryId}
                  </span>
                  <span className="shrink-0 text-data">
                    {weightChangeLabel(entry.oldWeight, entry.newWeight)}
                  </span>
                  <span className="min-w-full text-meta text-muted sm:min-w-0">
                    {entry.reason}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" pending={restoring} onClick={restoreHidden}>
          Вернуть скрытые новости
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="danger">Сбросить предпочтения</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Сбросить предпочтения?</AlertDialogTitle>
            <AlertDialogDescription>
              Все веса вернутся к 1,00. Скрытые материалы останутся скрытыми.
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>Отмена</AlertDialogCancel>
              <AlertDialogAction variant="danger" onClick={resetWeights}>
                Сбросить предпочтения
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

function ComparisonList({
  title,
  articles,
  categoryTitle,
}: {
  title: string;
  articles: AdaptationArticle[];
  categoryTitle: (categoryId: string) => string;
}) {
  return (
    <section className="min-w-0">
      <h2 className="text-zone-title">{title}</h2>
      <ol className="mt-2">
        {articles.map((article, index) => (
          <li
            key={article.id}
            className="flex gap-3 border-b border-border py-2"
          >
            <span className="text-data text-muted">{index + 1}</span>
            <div className="min-w-0">
              <p className="text-row-title">{article.title}</p>
              <p className="text-meta text-muted">{categoryTitle(article.categoryId)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function withMarks(
  articles: AdaptationArticle[],
  marks: Record<string, ArticleMark>,
) {
  return articles.map((article) => {
    const mark = marks[article.id];
    return {
      ...article,
      read: mark?.read ?? false,
      saved: mark?.saved ?? false,
      hidden: mark?.hidden ?? false,
    };
  });
}
