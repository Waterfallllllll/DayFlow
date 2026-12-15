import { Suspense } from "react";
import { HomeClock, HomeClockFallback } from "@/components/layout/home-clock";
import {
  agendaZoneClassName,
  habitsZoneClassName,
  newsZoneClassName,
  PageShell,
} from "@/components/layout/page-shell";
import { AgendaPanel } from "@/features/calendar/components/agenda-panel";
import { AgendaSkeleton } from "@/features/calendar/components/agenda-skeleton";
import type { TimeZoneId } from "@/features/calendar/domain/time";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { HabitsSkeleton } from "@/features/habits/components/habits-skeleton";
import { TodayHabits } from "@/features/habits/components/today-habits";
import { NewsSkeleton } from "@/features/news/components/news-skeleton";
import { RankedNews } from "@/features/news/components/ranked-news";
import { DEMO_DISPLAY_NAME, DEMO_TIMEZONE } from "@/server/user/demo-profile";
import { getViewer } from "@/server/user/viewer";

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const viewer = await getViewer();

  return (
    <PageShell
      displayName={viewer.displayName}
      timeZone={viewer.timeZone}
      clock={
        <Suspense fallback={<HomeClockFallback />}>
          <HeaderClock displayName={viewer.displayName} timeZone={viewer.timeZone} />
        </Suspense>
      }
    >
      <Suspense fallback={<HabitsSkeleton className={habitsZoneClassName} />}>
        <TodayHabitsSlot className={habitsZoneClassName} />
      </Suspense>
      <Suspense fallback={<AgendaSkeleton className={agendaZoneClassName} />}>
        <AgendaPanel className={agendaZoneClassName} />
      </Suspense>
      <Suspense fallback={<NewsSkeleton className={newsZoneClassName} />}>
        <NewsSlot className={newsZoneClassName} timeZone={viewer.timeZone} />
      </Suspense>
    </PageShell>
  );
}

function HomeFallback() {
  return (
    <PageShell
      displayName={DEMO_DISPLAY_NAME}
      timeZone={DEMO_TIMEZONE}
      clock={<HomeClockFallback />}
    >
      <HabitsSkeleton className={habitsZoneClassName} />
      <AgendaSkeleton className={agendaZoneClassName} />
      <NewsSkeleton className={newsZoneClassName} />
    </PageShell>
  );
}

async function TodayHabitsSlot({ className }: { className: string }) {
  return <TodayHabits className={className} />;
}

async function NewsSlot({
  className,
  timeZone,
}: {
  className: string;
  timeZone: TimeZoneId;
}) {
  const clock = await getHomeClock(timeZone);

  return <RankedNews className={className} timeZone={timeZone} nowIso={clock.nowIso} />;
}

async function HeaderClock({
  displayName,
  timeZone,
}: {
  displayName: string;
  timeZone: TimeZoneId;
}) {
  const clock = await getHomeClock(timeZone);

  return (
    <HomeClock
      greeting={clock.greeting}
      dateLabel={clock.dateLabel}
      isoDate={clock.isoDate}
      displayName={displayName}
    />
  );
}
