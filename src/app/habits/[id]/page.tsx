import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SkeletonRows } from "@/components/layout/skeleton-rows";
import { Button } from "@/components/ui/button";
import { lastThirtyDays } from "@/app/habits/days";
import { HabitHistory } from "@/features/habits/components/habit-history";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { getHabitDetail } from "@/features/habits/server/queries";
import { getDemoUser } from "@/server/user/get-demo-user";

export default function HabitHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <Button variant="secondary" asChild>
        <Link href="/">Сегодня</Link>
      </Button>
      <Suspense fallback={<HabitHistoryFallback />}>
        <HabitHistorySection params={params} />
      </Suspense>
    </main>
  );
}

async function HabitHistorySection({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getDemoUser();
  const clock = await getHomeClock(user.timezone);
  const habit = await getHabitDetail(id);

  if (!habit) {
    notFound();
  }

  return (
    <HabitHistory
      habit={habit}
      todayIso={clock.isoDate}
      days={lastThirtyDays(clock.isoDate, user.timezone)}
    />
  );
}

function HabitHistoryFallback() {
  return (
    <div className="w-full" role="status">
      <span className="sr-only">Загрузка привычек</span>
      <SkeletonRows count={3} />
    </div>
  );
}
