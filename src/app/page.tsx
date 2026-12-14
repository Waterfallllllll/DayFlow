import { Suspense } from "react";
import { HomeClock, HomeClockFallback } from "@/components/layout/home-clock";
import {
  agendaZoneClassName,
  habitsZoneClassName,
  newsZoneClassName,
  PageShell,
} from "@/components/layout/page-shell";
import { Agenda } from "@/features/calendar/components/agenda";
import { AgendaSkeleton } from "@/features/calendar/components/agenda-skeleton";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { HabitsSkeleton } from "@/features/habits/components/habits-skeleton";
import { TodayHabits } from "@/features/habits/components/today-habits";
import { NewsSkeleton } from "@/features/news/components/news-skeleton";
import { RankedNews } from "@/features/news/components/ranked-news";
import { DEMO_DISPLAY_NAME, DEMO_TIMEZONE } from "@/server/user/demo-profile";

export default function Home() {
  return (
    <PageShell
      displayName={DEMO_DISPLAY_NAME}
      timeZone={DEMO_TIMEZONE}
      clock={
        <Suspense fallback={<HomeClockFallback />}>
          <HeaderClock />
        </Suspense>
      }
    >
      <Suspense fallback={<HabitsSkeleton className={habitsZoneClassName} />}>
        <TodayHabitsSlot className={habitsZoneClassName} />
      </Suspense>
      <Suspense fallback={<AgendaSkeleton className={agendaZoneClassName} />}>
        <AgendaSlot className={agendaZoneClassName} />
      </Suspense>
      <Suspense fallback={<NewsSkeleton className={newsZoneClassName} />}>
        <NewsSlot className={newsZoneClassName} />
      </Suspense>
    </PageShell>
  );
}

async function TodayHabitsSlot({ className }: { className: string }) {
  const clock = await getHomeClock(DEMO_TIMEZONE);

  return <TodayHabits className={className} todayIso={clock.isoDate} />;
}

async function AgendaSlot({ className }: { className: string }) {
  const clock = await getHomeClock(DEMO_TIMEZONE);

  return (
    <Agenda
      className={className}
      todayIso={clock.isoDate}
      hour={clock.hour}
      minute={clock.minute}
    />
  );
}

async function NewsSlot({ className }: { className: string }) {
  const clock = await getHomeClock(DEMO_TIMEZONE);

  return (
    <RankedNews className={className} timeZone={DEMO_TIMEZONE} nowIso={clock.nowIso} />
  );
}

async function HeaderClock() {
  const clock = await getHomeClock(DEMO_TIMEZONE);

  return (
    <HomeClock
      greeting={clock.greeting}
      dateLabel={clock.dateLabel}
      isoDate={clock.isoDate}
      displayName={DEMO_DISPLAY_NAME}
    />
  );
}
