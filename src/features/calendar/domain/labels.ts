import { addIsoDays, weekIsoDates } from "@/features/calendar/domain/dates";
import {
  formatCivilDate,
  formatClock,
  formatDayMonth,
  formatMonthTitle,
  formatWeekTitle,
} from "@/features/calendar/domain/time";
import type { CalendarEvent, CalendarView } from "@/features/calendar/types";

export function periodTitle(view: CalendarView, anchorIso: string): string {
  if (view === "month") return formatMonthTitle(anchorIso);
  if (view === "day") return formatCivilDate(anchorIso);
  const days = weekIsoDates(anchorIso);
  return formatWeekTitle(days[0], days[6]);
}

export function formatEventSpan(event: CalendarEvent): string {
  if (event.allDay) {
    if (event.startDate === event.endDate) return "Весь день";
    return `${formatDayMonth(event.startDate, "UTC")} – ${formatDayMonth(event.endDate, "UTC")}`;
  }

  const start = formatClock(event.startHour, event.startMinute);
  const end = formatClock(event.endHour, event.endMinute);

  if (event.startDate === event.endDate) return `${start}–${end}`;

  return `${formatDayMonth(event.startDate, "UTC")}, ${start} – ${formatDayMonth(event.endDate, "UTC")}, ${end}`;
}

export function agendaWhen(event: CalendarEvent, todayIso: string): string {
  const tomorrow = addIsoDays(todayIso, 1);

  if (event.allDay) {
    if (event.startDate === todayIso) return "Весь день";
    if (event.startDate === tomorrow && event.endDate === tomorrow) return "Завтра";
    return formatDayMonth(event.startDate, "UTC");
  }

  const clock = formatClock(event.startHour, event.startMinute);
  if (event.startDate === todayIso) return clock;
  if (event.startDate === tomorrow) return `Завтра, ${clock}`;
  return `${formatDayMonth(event.startDate, "UTC")}, ${clock}`;
}
