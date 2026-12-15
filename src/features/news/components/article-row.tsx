"use client";

import { Bookmark, Check, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import type { ArticleFlags, NewsArticleDraft } from "@/features/news/types";

const rowClassName =
  "border-b border-border transition-colors duration-state-change ease-state-change hover:bg-surface-hover";

export function ArticleRow({
  article,
  flags,
  weightLabel,
  publishedLabel,
  flash,
  onOpen,
  onRead,
  onToggleSaved,
  onHide,
}: {
  article: NewsArticleDraft;
  flags: ArticleFlags;
  weightLabel: string;
  publishedLabel: string;
  flash: boolean;
  onOpen: () => boolean | Promise<boolean>;
  onRead: () => void;
  onToggleSaved: () => void;
  onHide: () => void;
}) {
  return (
    <li className={cn(rowClassName, flash && "dayflow-row-flash")}>
      <article className="flex flex-col gap-3 py-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-row-title"
              onClick={(event) => {
                event.preventDefault();
                void Promise.resolve(onOpen()).then((ok) => {
                  if (ok) {
                    window.open(article.url, "_blank", "noopener,noreferrer");
                  }
                });
              }}
            >
              {article.title}
              <span className="sr-only">, новая вкладка</span>
            </a>
            <p className="mt-1 text-body text-muted">{article.summary}</p>
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="text-meta">
              {NEWS_CATEGORY_LABEL[article.category]}
              <span aria-hidden="true"> · </span>
              <span className="text-data">
                <span className="sr-only">Вес </span>
                {weightLabel}
              </span>
            </p>
            <p className="text-meta text-muted">
              {article.source}
              <span aria-hidden="true"> · </span>
              <time dateTime={article.publishedAt}>{publishedLabel}</time>
            </p>
            {flags.opened ? <p className="text-meta">Открыто</p> : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            aria-pressed={flags.read}
            aria-label={flags.read ? "Прочитано" : "Отметить прочитанным"}
            disabled={flags.read}
            className={cn("max-lg:w-9 max-lg:px-0", flags.read && "bg-surface-active")}
            onClick={onRead}
          >
            <Check aria-hidden="true" className="lg:hidden" size={16} strokeWidth={1.75} />
            <span aria-hidden="true" className="hidden lg:inline">
              Прочитано
            </span>
          </Button>
          <Button
            variant="secondary"
            aria-pressed={flags.saved}
            aria-label={flags.saved ? "Сохранено" : "Сохранить"}
            className={cn("max-lg:w-9 max-lg:px-0", flags.saved && "bg-surface-active")}
            onClick={onToggleSaved}
          >
            <Bookmark aria-hidden="true" className="lg:hidden" size={16} strokeWidth={1.75} />
            <span aria-hidden="true" className="hidden lg:inline">
              {flags.saved ? "Сохранено" : "Сохранить"}
            </span>
          </Button>
          <Button
            variant="secondary"
            aria-label="Скрыть"
            className="max-lg:w-9 max-lg:px-0"
            onClick={onHide}
          >
            <EyeOff aria-hidden="true" className="lg:hidden" size={16} strokeWidth={1.75} />
            <span aria-hidden="true" className="hidden lg:inline">
              Скрыть
            </span>
          </Button>
        </div>
      </article>
    </li>
  );
}
