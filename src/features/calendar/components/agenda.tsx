"use client";

import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { agendaWhen } from "@/features/calendar/domain/labels";
import { EventDialog } from "@/features/calendar/components/event-dialog";
import { MiniMonth, WeekStrip } from "@/features/calendar/components/mini-month";
import { useCalendarEvents } from "@/features/calendar/components/use-calendar-events";
import {
  EVENT_CATEGORY_CLASS,
  EVENT_CATEGORY_LABEL,
  type CalendarEvent,
} from "@/features/calendar/types";

export function Agenda({
  className,
  todayIso,
  events,
  upcoming,
}: {
  className: string;
  todayIso: string;
  events: readonly CalendarEvent[];
  upcoming: readonly CalendarEvent[];
}) {
  const calendar = useCalendarEvents(knownEvents(events, upcoming));

  return (
    <section aria-labelledby="agenda-heading" className={className}>
      <h2 id="agenda-heading" className="text-zone-title">
        Ближайшее
      </h2>
      <div className="mt-4 hidden lg:block">
        <MiniMonth todayIso={todayIso} events={events} />
      </div>
      <div className="mt-4 lg:hidden">
        <WeekStrip todayIso={todayIso} events={events} />
      </div>
      {upcoming.length === 0 ? (
        <EmptyState
          message="Ближайших событий нет."
          action={
            <Button variant="primary" onClick={() => calendar.openCreate(todayIso)}>
              Создать событие
            </Button>
          }
        />
      ) : (
        <ul className="mt-4">
          {upcoming.map((event, index) => (
            <li
              key={event.id}
              className={cn(
                "border-b border-border",
                index === 3 && "hidden lg:list-item",
                calendar.flashId === event.id && "dayflow-row-flash",
              )}
            >
              <button
                type="button"
                className="flex w-full items-start gap-3 py-3 text-left hover:bg-surface-hover"
                onClick={() => calendar.openEdit(event)}
              >
                <span className="shrink-0 text-data">{agendaWhen(event, todayIso)}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-row-title">{event.title}</span>
                  <CategoryLine category={event.category} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" asChild className="mt-4 self-start">
        <Link href="/calendar">Открыть календарь</Link>
      </Button>
      <EventDialog
        open={calendar.open}
        onOpenChange={calendar.setOpen}
        session={calendar.session}
        todayIso={todayIso}
        onSave={calendar.save}
        onDelete={calendar.remove}
      />
    </section>
  );
}

function knownEvents(
  events: readonly CalendarEvent[],
  upcoming: readonly CalendarEvent[],
): CalendarEvent[] {
  const map = new Map<string, CalendarEvent>();
  for (const event of events) map.set(event.id, event);
  for (const event of upcoming) map.set(event.id, event);
  return [...map.values()];
}

function CategoryLine({ category }: { category: CalendarEvent["category"] }) {
  return (
    <span className="inline-flex items-center gap-2 text-meta text-muted">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", EVENT_CATEGORY_CLASS[category])}
      />
      {EVENT_CATEGORY_LABEL[category]}
    </span>
  );
}
