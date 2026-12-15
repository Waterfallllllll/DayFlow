import { Suspense } from "react";
import Link from "next/link";
import { SkeletonRows } from "@/components/layout/skeleton-rows";
import { Button } from "@/components/ui/button";
import { AdaptationBoard } from "@/features/adaptation/components/adaptation-board";
import type { AdaptationArticle } from "@/features/adaptation/types";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import { previewArticles } from "@/features/news/preview";
import { NEWS_CATEGORY_KEYS } from "@/features/news/types";
import { getViewer } from "@/server/user/viewer";

export default function AdaptationPage() {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <Button variant="secondary" asChild>
        <Link href="/">Сегодня</Link>
      </Button>
      <h1 className="text-page-title">Персонализация</h1>
      <Suspense fallback={<AdaptationFallback />}>
        <AdaptationSection />
      </Suspense>
    </main>
  );
}

async function AdaptationSection() {
  const viewer = await getViewer();
  const clock = await getHomeClock(viewer.timeZone);
  const articles: AdaptationArticle[] = previewArticles(clock.nowIso).map((article) => ({
    id: article.id,
    title: article.title,
    categoryId: article.category,
    publishedAt: article.publishedAt,
    seed: true,
  }));

  return (
    <AdaptationBoard
      categories={NEWS_CATEGORY_KEYS.map((id) => ({
        id,
        title: NEWS_CATEGORY_LABEL[id],
      }))}
      articles={articles}
      nowIso={clock.nowIso}
      timeZone={viewer.timeZone}
    />
  );
}

function AdaptationFallback() {
  return (
    <div className="w-full" role="status">
      <span className="sr-only">Загрузка персонализации</span>
      <SkeletonRows count={7} />
    </div>
  );
}
