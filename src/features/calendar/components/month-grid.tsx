import Link from "next/link";
import { monthCells } from "@/features/calendar/domain/dates";
import { eventsOnDay } from "@/features/calendar/domain/events";
import { calendarHref } from "@/features/calendar/domain/query";
import { formatCivilDate, formatClock, formatWeekdayShort } from "@/features/calendar/domain/time";
import {
  EVENT_CATEGORY_CLASS,
  EVENT_CATEGORY_LABEL,
  type CalendarEvent,
} from "@/features/calendar/types";
import { cn } from "@/components/ui/cn";

const VISIBLE_TITLES = 3;

export function MonthGrid({
  anchorIso,
  todayIso,
  events,
  flashId,
  onEdit,
}: {
  anchorIso: string;
  todayIso: string;
  events: readonly CalendarEvent[];
  flashId: string | null;
  onEdit: (event: CalendarEvent) => void;
}) {
  const cells = monthCells(anchorIso);

  return (
    <div className="w-full overflow-x-auto">
      <div className="grid min-w-[44rem] grid-cols-7 border-t border-l border-border">
        {cells.slice(0, 7).map((cell) => (
          <div
            key={`weekday-${cell.iso}`}
            className="border-r border-b border-border px-1 py-2 text-caption text-muted"
          >
            {formatWeekdayShort(cell.iso)}
          </div>
        ))}
        {cells.map((cell) => {
          const dayEvents = eventsOnDay(events, cell.iso);
          const shown = dayEvents.slice(0, VISIBLE_TITLES);
          const rest = dayEvents.length - shown.length;
          const today = cell.iso === todayIso;
          const label = formatCivilDate(cell.iso);

          return (
            <div
              key={cell.iso}
              className="relative flex min-h-28 flex-col gap-1 border-r border-b border-border p-1"
            >
              <Link
                href={calendarHref(cell.iso, "day")}
                scroll={false}
                prefetch={false}
                aria-label={`Открыть ${label}`}
                aria-current={today ? "date" : undefined}
                className="absolute inset-0 hover:bg-surface-hover"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none relative z-10 w-fit text-data",
                  today
                    ? "text-primary"
                    : cell.inMonth
                      ? "text-on-surface"
                      : "text-muted",
                )}
              >
                {cell.day}
              </span>
              <div className="relative z-10 flex flex-col">
                {shown.map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-1 truncate rounded-sm px-1 text-left hover:bg-surface-active",
                      flashId === event.id && "dayflow-row-flash",
                    )}
                    aria-label={eventLabel(event)}
                    onClick={() => onEdit(event)}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        EVENT_CATEGORY_CLASS[event.category],
                      )}
                    />
                    {event.allDay ? null : (
                      <span className="shrink-0 text-data">
                        {formatClock(event.startHour, event.startMinute)}
                      </span>
                    )}
                    <span className="truncate text-caption">
                      {event.title}
                      <span className="text-muted">
                        {" "}
                        · {EVENT_CATEGORY_LABEL[event.category]}
                      </span>
                    </span>
                  </button>
                ))}
                {rest > 0 ? (
                  <Link
                    href={calendarHref(cell.iso, "day")}
                    scroll={false}
                    prefetch={false}
                    className="px-1 text-caption text-muted hover:text-on-surface"
                  >
                    +{rest}
                  </Link>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function eventLabel(event: CalendarEvent): string {
  const when = event.allDay
    ? "весь день"
    : formatClock(event.startHour, event.startMinute);
  return `${event.title}, ${when}, ${EVENT_CATEGORY_LABEL[event.category]}`;
}
