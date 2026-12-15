import { TZDate, tz } from "@date-fns/tz";
import {
  addDays,
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { CalendarView } from "@/features/calendar/types";

const utc = tz("UTC");

function parseCivil(iso: string): TZDate {
  const [year, month, day] = iso.split("-").map(Number);
  return new TZDate(year, month - 1, day, 12, 0, "UTC");
}

function formatCivil(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = parseCivil(value);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function addIsoDays(iso: string, amount: number): string {
  return formatCivil(addDays(parseCivil(iso), amount, { in: utc }));
}

export function addIsoMonths(iso: string, amount: number): string {
  return formatCivil(addMonths(parseCivil(iso), amount, { in: utc }));
}

export function addIsoYears(iso: string, amount: number): string {
  return formatCivil(addYears(parseCivil(iso), amount, { in: utc }));
}

export function daysInMonth(year: number, month: number): number {
  const end = endOfMonth(new TZDate(year, month - 1, 1, 12, 0, "UTC"), {
    in: utc,
  });
  return end.getDate();
}

export function splitIso(iso: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
}

export function joinIso(year: number, month: number, day: number): string {
  const last = daysInMonth(year, month);
  const clamped = Math.min(Math.max(day, 1), last);
  return formatCivil(new TZDate(year, month - 1, clamped, 12, 0, "UTC"));
}

export type MonthCell = {
  iso: string;
  inMonth: boolean;
  day: number;
};

export function monthCells(anchorIso: string): MonthCell[] {
  const anchor = parseCivil(anchorIso);
  const monthStart = startOfMonth(anchor, { in: utc });
  const monthEnd = endOfMonth(anchor, { in: utc });
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1, in: utc });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1, in: utc });

  return eachDayOfInterval(
    { start: gridStart, end: gridEnd },
    { in: utc },
  ).map((date) => ({
    iso: formatCivil(date),
    inMonth: date.getMonth() === anchor.getMonth(),
    day: date.getDate(),
  }));
}

export function weekIsoDates(anchorIso: string): string[] {
  const start = startOfWeek(parseCivil(anchorIso), {
    weekStartsOn: 1,
    in: utc,
  });

  return Array.from({ length: 7 }, (_, index) =>
    formatCivil(addDays(start, index, { in: utc })),
  );
}

/** Включительные местные границы видимой сетки, вместе с днями соседнего месяца. */
export function visibleRange(
  view: CalendarView,
  anchorIso: string,
): { start: string; end: string } {
  if (view === "day") return { start: anchorIso, end: anchorIso };

  if (view === "week") {
    const days = weekIsoDates(anchorIso);
    return { start: days[0] ?? anchorIso, end: days[6] ?? anchorIso };
  }

  const cells = monthCells(anchorIso);
  return {
    start: cells[0]?.iso ?? anchorIso,
    end: cells[cells.length - 1]?.iso ?? anchorIso,
  };
}

export function shiftAnchor(
  iso: string,
  view: CalendarView,
  direction: -1 | 1,
): string {
  if (view === "month") return addIsoMonths(iso, direction);
  if (view === "week") return addIsoDays(iso, direction * 7);
  return addIsoDays(iso, direction);
}
