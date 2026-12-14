import Link from "next/link";
import { monthCells, weekIsoDates } from "@/features/calendar/domain/dates";
import { eventsOnDay } from "@/features/calendar/domain/events";
import { calendarHref } from "@/features/calendar/domain/query";
import { formatCivilDate, formatWeekdayShort } from "@/features/calendar/domain/time";
import type { CalendarEvent } from "@/features/calendar/types";
import { cn } from "@/components/ui/cn";

export function MiniMonth({
  todayIso,
  events,
}: {
  todayIso: string;
  events: readonly CalendarEvent[];
}) {
  const cells = monthCells(todayIso);

  return (
    <div className="grid grid-cols-7">
      {cells.slice(0, 7).map((cell) => (
        <div
          key={`weekday-${cell.iso}`}
          className="py-1 text-center text-caption text-muted"
        >
          {formatWeekdayShort(cell.iso)}
        </div>
      ))}
      {cells.map((cell) => (
        <DayLink
          key={cell.iso}
          iso={cell.iso}
          today={cell.iso === todayIso}
          muted={!cell.inMonth}
          marked={eventsOnDay(events, cell.iso).length > 0}
          label={String(cell.day)}
        />
      ))}
    </div>
  );
}

export function WeekStrip({
  todayIso,
  events,
}: {
  todayIso: string;
  events: readonly CalendarEvent[];
}) {
  return (
    <div className="grid grid-cols-7">
      {weekIsoDates(todayIso).map((iso) => (
        <DayLink
          key={iso}
          iso={iso}
          today={iso === todayIso}
          muted={false}
          marked={eventsOnDay(events, iso).length > 0}
          label={String(Number(iso.slice(8, 10)))}
          caption={formatWeekdayShort(iso)}
        />
      ))}
    </div>
  );
}

function DayLink({
  iso,
  today,
  muted,
  marked,
  label,
  caption,
}: {
  iso: string;
  today: boolean;
  muted: boolean;
  marked: boolean;
  label: string;
  caption?: string;
}) {
  return (
    <Link
      href={calendarHref(iso, "day")}
      prefetch={false}
      aria-label={formatCivilDate(iso)}
      aria-current={today ? "date" : undefined}
      className={cn(
        "relative flex items-center justify-center rounded-sm hover:bg-surface-hover",
        caption ? "min-h-16 flex-col gap-1 py-1" : "h-9",
      )}
    >
      {caption ? <span className="text-caption text-muted">{caption}</span> : null}
      <span
        className={cn(
          "text-data",
          today ? "text-primary" : muted ? "text-muted" : "text-on-surface",
        )}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          caption ? undefined : "absolute bottom-0.5",
          marked ? "bg-on-surface" : "bg-transparent",
        )}
      />
    </Link>
  );
}
