import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SkeletonRows } from "@/components/layout/skeleton-rows";
import { Button } from "@/components/ui/button";
import { CalendarBoard } from "@/features/calendar/components/calendar-board";
import { calendarHref, parseCalendarQuery } from "@/features/calendar/domain/query";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { DEMO_TIMEZONE } from "@/server/user/demo-profile";

export default function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string | string[];
    date?: string | string[];
  }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <Button variant="secondary" asChild>
        <Link href="/">Сегодня</Link>
      </Button>
      <Suspense fallback={<CalendarFallback />}>
        <CalendarSection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function CalendarSection({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string | string[];
    date?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const clock = await getHomeClock(DEMO_TIMEZONE);
  const query = parseCalendarQuery(params.view, params.date, clock.isoDate);

  if (!query.canonical) {
    redirect(calendarHref(query.date, query.view));
  }

  return (
    <CalendarBoard date={query.date} view={query.view} todayIso={clock.isoDate} />
  );
}

function CalendarFallback() {
  return (
    <div className="w-full" role="status">
      <span className="sr-only">Загрузка календаря</span>
      <SkeletonRows count={6} />
    </div>
  );
}
