import { Suspense } from "react";
import Link from "next/link";
import { SkeletonRows } from "@/components/layout/skeleton-rows";
import { Button } from "@/components/ui/button";
import { AdaptationBoard } from "@/features/adaptation/components/adaptation-board";
import { getAdaptationSnapshot } from "@/features/adaptation/server/queries";
import { isTimeZoneId } from "@/features/calendar/domain/time";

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
  const snapshot = await getAdaptationSnapshot();
  const timeZone = isTimeZoneId(snapshot.timeZone)
    ? snapshot.timeZone
    : "Europe/Moscow";

  return (
    <AdaptationBoard
      categories={snapshot.categories}
      articles={snapshot.articles}
      marks={snapshot.marks}
      weights={snapshot.weights}
      journal={snapshot.journal}
      counters={snapshot.counters}
      nowIso={snapshot.nowIso}
      timeZone={timeZone}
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
