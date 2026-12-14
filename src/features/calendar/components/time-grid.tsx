import Link from "next/link";
import { eventsOnDay, placeDay } from "@/features/calendar/domain/events";
import { calendarHref } from "@/features/calendar/domain/query";
import { formatEventSpan } from "@/features/calendar/domain/labels";
import {
  formatCivilDate,
  formatClock,
  formatWeekdayShort,
} from "@/features/calendar/domain/time";
import {
  EVENT_CATEGORY_CLASS,
  EVENT_CATEGORY_LABEL,
  GRID_END_HOUR,
  GRID_START_HOUR,
  type CalendarEvent,
} from "@/features/calendar/types";
import { cn } from "@/components/ui/cn";

const HOURS = Array.from(
  { length: GRID_END_HOUR - GRID_START_HOUR },
  (_, index) => GRID_START_HOUR + index,
);

export function TimeGrid({
  days,
  todayIso,
  events,
  flashId,
  onCreateAt,
  onEdit,
}: {
  days: readonly string[];
  todayIso: string;
  events: readonly CalendarEvent[];
  flashId: string | null;
  onCreateAt: (iso: string, hour: number) => void;
  onEdit: (event: CalendarEvent) => void;
}) {
  const wide = days.length > 1;
  const layouts = days.map((iso) => ({ iso, layout: placeDay(events, iso) }));
  const showOutside =
    wide && layouts.some((item) => item.layout.outside.length > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className={cn("w-full", wide && "overflow-x-auto")}>
        <div
          className={cn("grid border-t border-l border-border", wide && "min-w-[48rem]")}
          style={{
            gridTemplateColumns: `4.5rem repeat(${days.length}, minmax(0, 1fr))`,
          }}
        >
          <div className="border-r border-b border-border" />
          {days.map((iso) => {
            const today = iso === todayIso;
            return (
              <Link
                key={`head-${iso}`}
                href={calendarHref(iso, "day")}
                scroll={false}
                prefetch={false}
                aria-current={today ? "date" : undefined}
                className="flex flex-col border-r border-b border-border px-2 py-2 hover:bg-surface-hover"
              >
                <span className="text-caption text-muted">{formatWeekdayShort(iso)}</span>
                <span className={cn("text-data", today && "text-primary")}>
                  {Number(iso.slice(8, 10))}
                </span>
              </Link>
            );
          })}
          <div className="border-r border-b border-border px-2 py-2 text-caption text-muted">
            Весь день
          </div>
          {layouts.map(({ iso, layout }) => (
            <div
              key={`all-day-${iso}`}
              className="flex min-h-11 flex-col border-r border-b border-border p-1"
            >
              {layout.allDay.map((event) => (
                <EventButton
                  key={event.id}
                  event={event}
                  flash={flashId === event.id}
                  onEdit={onEdit}
                />
              ))}
            </div>
          ))}
          <div className="border-r border-border">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="flex h-12 items-start justify-end border-b border-border pr-2 text-data text-muted"
              >
                {formatClock(hour, 0)}
              </div>
            ))}
          </div>
          {layouts.map(({ iso, layout }) => (
            <div key={`hours-${iso}`} className="relative border-r border-border">
              {HOURS.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  className="block h-12 w-full border-b border-border hover:bg-surface-hover"
                  aria-label={`Создать событие ${formatCivilDate(iso)} в ${formatClock(hour, 0)}`}
                  onClick={() => onCreateAt(iso, hour)}
                />
              ))}
              {layout.timed.map((item) => (
                <button
                  key={item.event.id}
                  type="button"
                  className={cn(
                    "absolute z-10 overflow-hidden border border-border bg-surface px-1 text-left hover:bg-surface-hover",
                    flashId === item.event.id && "dayflow-row-flash",
                  )}
                  style={{
                    top: `${item.top}%`,
                    height: `${item.height}%`,
                    left: `calc(${item.column} * 100% / ${item.columns})`,
                    width: `calc(100% / ${item.columns})`,
                  }}
                  aria-label={describedEvent(item.event)}
                  onClick={() => onEdit(item.event)}
                >
                  <EventText event={item.event} />
                </button>
              ))}
            </div>
          ))}
          {showOutside ? (
            <>
              <div className="border-r border-b border-border" />
              {layouts.map(({ iso, layout }) => (
                <div
                  key={`outside-${iso}`}
                  className="flex flex-col border-r border-b border-border p-1"
                >
                  {layout.outside.map((event) => (
                    <EventButton
                      key={event.id}
                      event={event}
                      flash={flashId === event.id}
                      onEdit={onEdit}
                      detail={formatEventSpan(event)}
                    />
                  ))}
                </div>
              ))}
            </>
          ) : null}
        </div>
      </div>
      {days.length === 1 ? (
        <DayList
          iso={days[0]}
          events={events}
          flashId={flashId}
          onEdit={onEdit}
        />
      ) : null}
    </div>
  );
}

function DayList({
  iso,
  events,
  flashId,
  onEdit,
}: {
  iso: string;
  events: readonly CalendarEvent[];
  flashId: string | null;
  onEdit: (event: CalendarEvent) => void;
}) {
  const items = eventsOnDay(events, iso);

  return (
    <section aria-labelledby="day-list-heading">
      <h2 id="day-list-heading" className="text-zone-title">
        События дня
      </h2>
      {items.length === 0 ? (
        <p className="pt-4 text-body text-muted">В этот день событий нет.</p>
      ) : (
        <ul className="mt-2">
          {items.map((event) => (
            <li
              key={event.id}
              className={cn(
                "border-b border-border",
                flashId === event.id && "dayflow-row-flash",
              )}
            >
              <button
                type="button"
                className="flex w-full flex-col gap-1 py-3 text-left hover:bg-surface-hover sm:flex-row sm:items-baseline sm:gap-3"
                onClick={() => onEdit(event)}
              >
                <span className="shrink-0 text-data">{formatEventSpan(event)}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-row-title">{event.title}</span>
                  <span className="inline-flex items-center gap-2 text-meta text-muted">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 rounded-full",
                        EVENT_CATEGORY_CLASS[event.category],
                      )}
                    />
                    {EVENT_CATEGORY_LABEL[event.category]}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function EventButton({
  event,
  flash,
  detail,
  onEdit,
}: {
  event: CalendarEvent;
  flash: boolean;
  detail?: string;
  onEdit: (event: CalendarEvent) => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full flex-col items-start rounded-sm px-1 py-1 text-left hover:bg-surface-hover",
        flash && "dayflow-row-flash",
      )}
      aria-label={describedEvent(event)}
      onClick={() => onEdit(event)}
    >
      <EventText event={event} />
      {detail ? <span className="text-data text-muted">{detail}</span> : null}
    </button>
  );
}

function EventText({ event }: { event: CalendarEvent }) {
  return (
    <span className="flex min-w-0 items-center gap-1">
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", EVENT_CATEGORY_CLASS[event.category])}
      />
      <span className="truncate text-caption">
        {event.title}
        <span className="text-muted"> · {EVENT_CATEGORY_LABEL[event.category]}</span>
      </span>
    </span>
  );
}

function describedEvent(event: CalendarEvent): string {
  return `${event.title}, ${formatEventSpan(event)}, ${EVENT_CATEGORY_LABEL[event.category]}`;
}
