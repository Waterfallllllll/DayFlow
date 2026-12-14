import { isIsoDate } from "@/features/calendar/domain/dates";
import {
  CALENDAR_VIEWS,
  type CalendarView,
} from "@/features/calendar/types";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function calendarHref(date: string, view: CalendarView): string {
  return `/calendar?date=${date}&view=${view}`;
}

export function parseCalendarQuery(
  viewParam: string | string[] | undefined,
  dateParam: string | string[] | undefined,
  todayIso: string,
): { view: CalendarView; date: string; canonical: boolean } {
  const viewRaw = first(viewParam);
  const dateRaw = first(dateParam);
  const view = CALENDAR_VIEWS.find((item) => item === viewRaw) ?? null;
  const date = dateRaw && isIsoDate(dateRaw) ? dateRaw : null;

  if (view && date) {
    return { view, date, canonical: true };
  }

  const viewInvalid = viewRaw !== undefined && view === null;
  const dateInvalid = dateRaw !== undefined && date === null;

  if (viewInvalid || dateInvalid) {
    return { view: "month", date: todayIso, canonical: false };
  }

  return {
    view: view ?? "month",
    date: date ?? todayIso,
    canonical: false,
  };
}
