"use client";

import Link from "next/link";
import { buttonClassName, Button } from "@/components/ui/button";
import { shiftAnchor, weekIsoDates } from "@/features/calendar/domain/dates";
import { periodTitle } from "@/features/calendar/domain/labels";
import { calendarHref } from "@/features/calendar/domain/query";
import { EventDialog } from "@/features/calendar/components/event-dialog";
import { MonthGrid } from "@/features/calendar/components/month-grid";
import { TimeGrid } from "@/features/calendar/components/time-grid";
import { useCalendarEvents } from "@/features/calendar/components/use-calendar-events";
import {
  CALENDAR_VIEWS,
  CALENDAR_VIEW_LABEL,
  type CalendarEvent,
  type CalendarView,
} from "@/features/calendar/types";

export function CalendarBoard({
  date,
  view,
  todayIso,
  events,
}: {
  date: string;
  view: CalendarView;
  todayIso: string;
  events: readonly CalendarEvent[];
}) {
  const calendar = useCalendarEvents(events);
  const title = periodTitle(view, date);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-page-title">{title}</h1>
        <div
          role="group"
          aria-label="Масштаб календаря"
          className="flex flex-wrap gap-2"
        >
          {CALENDAR_VIEWS.map((item) => (
            <Link
              key={item}
              href={calendarHref(date, item)}
              scroll={false}
              aria-pressed={view === item}
              className={buttonClassName(
                "secondary",
                view === item ? "bg-surface-active" : undefined,
              )}
            >
              {CALENDAR_VIEW_LABEL[item]}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={calendarHref(shiftAnchor(date, view, -1), view)}
          scroll={false}
          className={buttonClassName("secondary")}
        >
          Предыдущий период
        </Link>
        <Link
          href={calendarHref(shiftAnchor(date, view, 1), view)}
          scroll={false}
          className={buttonClassName("secondary")}
        >
          Следующий период
        </Link>
        <Link
          href={calendarHref(todayIso, view)}
          scroll={false}
          className={buttonClassName("secondary")}
        >
          К сегодняшнему дню
        </Link>
        <Button variant="primary" onClick={() => calendar.openCreate(date)}>
          Событие
        </Button>
      </div>
      {view === "month" ? (
        <MonthGrid
          anchorIso={date}
          todayIso={todayIso}
          events={events}
          flashId={calendar.flashId}
          onEdit={calendar.openEdit}
        />
      ) : (
        <TimeGrid
          days={view === "week" ? weekIsoDates(date) : [date]}
          todayIso={todayIso}
          events={events}
          flashId={calendar.flashId}
          onCreateAt={calendar.openCreate}
          onEdit={calendar.openEdit}
        />
      )}
      <EventDialog
        open={calendar.open}
        onOpenChange={calendar.setOpen}
        session={calendar.session}
        todayIso={todayIso}
        onSave={calendar.save}
        onDelete={calendar.remove}
      />
    </div>
  );
}
