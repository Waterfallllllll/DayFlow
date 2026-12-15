import { monthCells } from "@/features/calendar/domain/dates";
import { Agenda } from "@/features/calendar/components/agenda";
import { getHomeClock } from "@/features/calendar/server/home-clock";
import { getEventsInRange, getUpcomingEvents } from "@/features/calendar/server/queries";
import { getViewer } from "@/server/user/viewer";

export async function AgendaPanel({ className }: { className: string }) {
  const viewer = await getViewer();
  const clock = await getHomeClock(viewer.timeZone);
  const cells = monthCells(clock.isoDate);
  const start = cells[0]?.iso ?? clock.isoDate;
  const end = cells[cells.length - 1]?.iso ?? clock.isoDate;
  const [events, upcoming] = await Promise.all([
    getEventsInRange(start, end),
    getUpcomingEvents(4),
  ]);

  return (
    <Agenda
      className={className}
      todayIso={clock.isoDate}
      events={events}
      upcoming={upcoming}
    />
  );
}
