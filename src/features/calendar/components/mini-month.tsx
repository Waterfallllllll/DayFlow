"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { monthCells, weekIsoDates } from "@/features/calendar/domain/dates";
import { eventsOnDay } from "@/features/calendar/domain/events";
import { calendarHref } from "@/features/calendar/domain/query";
import { formatCivilDate, formatWeekdayShort } from "@/features/calendar/domain/time";
import type { CalendarEvent } from "@/features/calendar/types";
import { cn } from "@/components/ui/cn";

const COLUMNS = 7;

function useRovingIso(isos: string[], preferred: string) {
  const [active, setActive] = useState(() =>
    isos.includes(preferred) ? preferred : (isos[0] ?? preferred),
  );

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = isos.indexOf(active);
    if (index < 0) return;

    let next = index;
    if (event.key === "ArrowRight") next = index + 1;
    else if (event.key === "ArrowLeft") next = index - 1;
    else if (event.key === "ArrowDown") next = index + COLUMNS;
    else if (event.key === "ArrowUp") next = index - COLUMNS;
    else if (event.key === "Home") next = index - (index % COLUMNS);
    else if (event.key === "End") {
      next = Math.min(isos.length - 1, index - (index % COLUMNS) + COLUMNS - 1);
    } else {
      return;
    }

    event.preventDefault();
    if (next < 0 || next >= isos.length) return;
    const iso = isos[next];
    if (!iso) return;
    setActive(iso);
    event.currentTarget.querySelector<HTMLElement>(`[data-iso="${iso}"]`)?.focus();
  }

  return { active, onKeyDown };
}

function rowsOf<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

export function MiniMonth({
  todayIso,
  events,
}: {
  todayIso: string;
  events: readonly CalendarEvent[];
}) {
  const cells = monthCells(todayIso);
  const isos = cells.map((cell) => cell.iso);
  const { active, onKeyDown } = useRovingIso(isos, todayIso);
  const weekdays = cells.slice(0, COLUMNS);

  return (
    <div role="grid" aria-label="Месяц" onKeyDown={onKeyDown}>
      <div role="row" className="grid grid-cols-7">
        {weekdays.map((cell) => (
          <div
            key={`weekday-${cell.iso}`}
            role="columnheader"
            className="py-1 text-center text-caption text-muted"
          >
            {formatWeekdayShort(cell.iso)}
          </div>
        ))}
      </div>
      {rowsOf(cells, COLUMNS).map((row) => (
        <div key={row[0]?.iso} role="row" className="grid grid-cols-7">
          {row.map((cell) => (
            <div key={cell.iso} role="gridcell">
              <DayLink
                iso={cell.iso}
                today={cell.iso === todayIso}
                muted={!cell.inMonth}
                marked={eventsOnDay(events, cell.iso).length > 0}
                label={String(cell.day)}
                tabIndex={active === cell.iso ? 0 : -1}
              />
            </div>
          ))}
        </div>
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
  const isos = weekIsoDates(todayIso);
  const { active, onKeyDown } = useRovingIso(isos, todayIso);

  return (
    <div role="grid" aria-label="Неделя" onKeyDown={onKeyDown}>
      <div role="row" className="grid grid-cols-7">
        {isos.map((iso) => (
          <div key={iso} role="gridcell">
            <DayLink
              iso={iso}
              today={iso === todayIso}
              muted={false}
              marked={eventsOnDay(events, iso).length > 0}
              label={String(Number(iso.slice(8, 10)))}
              caption={formatWeekdayShort(iso)}
              tabIndex={active === iso ? 0 : -1}
            />
          </div>
        ))}
      </div>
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
  tabIndex,
}: {
  iso: string;
  today: boolean;
  muted: boolean;
  marked: boolean;
  label: string;
  caption?: string;
  tabIndex: number;
}) {
  return (
    <Link
      href={calendarHref(iso, "day")}
      prefetch={false}
      data-iso={iso}
      tabIndex={tabIndex}
      aria-label={caption ? `${caption}, ${formatCivilDate(iso)}` : formatCivilDate(iso)}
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
