import { Suspense } from "react";
import Link from "next/link";
import { SkeletonRows } from "@/components/layout/skeleton-rows";
import { Button } from "@/components/ui/button";
import { HabitManager } from "@/features/habits/components/habit-manager";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { DEMO_TIMEZONE } from "@/server/user/demo-profile";

export default function HabitsPage() {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <Button variant="secondary" asChild>
        <Link href="/">Сегодня</Link>
      </Button>
      <Suspense fallback={<HabitsPageFallback />}>
        <HabitManagerSection />
      </Suspense>
    </main>
  );
}

async function HabitManagerSection() {
  const clock = await getHomeClock(DEMO_TIMEZONE);

  return <HabitManager todayIso={clock.isoDate} />;
}

function HabitsPageFallback() {
  return (
    <div className="w-full" role="status">
      <span className="sr-only">Загрузка привычек</span>
      <SkeletonRows count={4} />
    </div>
  );
}
