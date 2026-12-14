import { addCalendarDays, weekdayIndex } from "@/features/habits/domain/civil-date";
import { isWeekdayScheduled } from "@/features/habits/domain/schedule";

/** Карточка показывает 30 дней, включая сегодня: самый ранний — сегодня минус 29. */
export function earliestEditableDay(today: string): string {
  return addCalendarDays(today, -29);
}

export function completionDayError(
  completedOn: string,
  today: string,
  weekdayMask: number,
): string | null {
  if (completedOn > today) return "Этот день ещё не наступил.";
  if (completedOn < earliestEditableDay(today)) {
    return "Можно поправить только последние 30 дней.";
  }
  if (!isWeekdayScheduled(weekdayMask, weekdayIndex(completedOn))) {
    return "В этот день привычка не запланирована.";
  }
  return null;
}
