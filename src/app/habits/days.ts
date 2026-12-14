import { formatDayMonth } from "@/features/calendar/domain/time";
import { addCalendarDays, weekdayIndex } from "@/features/habits/domain/civil-date";
import type { HabitCalendarDay } from "@/features/habits/types";

export function lastThirtyDays(
  todayIso: string,
  timeZone: string,
): HabitCalendarDay[] {
  return Array.from({ length: 30 }, (_, index) => {
    const iso = addCalendarDays(todayIso, index - 29);

    return {
      iso,
      label: formatDayMonth(iso, timeZone),
      weekday: weekdayIndex(iso),
    };
  });
}
