import { addCalendarDays, weekdayIndex } from "@/features/habits/domain/civil-date";
import { isWeekdayScheduled } from "@/features/habits/domain/schedule";

export function currentStreak(
  completedDates: readonly string[],
  weekdayMask: number,
  today: string,
): number {
  const completed = new Set(completedDates);
  const todayScheduled = isWeekdayScheduled(weekdayMask, weekdayIndex(today));
  let cursor =
    todayScheduled && completed.has(today) ? today : addCalendarDays(today, -1);

  let streak = 0;

  for (let guard = 0; guard < 400; guard += 1) {
    if (isWeekdayScheduled(weekdayMask, weekdayIndex(cursor))) {
      if (!completed.has(cursor)) break;
      streak += 1;
    }
    cursor = addCalendarDays(cursor, -1);
  }

  return streak;
}

export function periodProgress(
  completedDates: readonly string[],
  weekdayMask: number,
  start: string,
  today: string,
): { completed: number; scheduled: number } {
  const completed = new Set(completedDates);
  let done = 0;
  let scheduled = 0;
  let cursor = start;

  for (let guard = 0; guard < 400 && cursor <= today; guard += 1) {
    if (isWeekdayScheduled(weekdayMask, weekdayIndex(cursor))) {
      scheduled += 1;
      if (completed.has(cursor)) done += 1;
    }
    cursor = addCalendarDays(cursor, 1);
  }

  return { completed: done, scheduled };
}

export function todayTotals(
  habits: readonly {
    archived: boolean;
    weekdays: number;
    completedOn: readonly string[];
  }[],
  today: string,
): { completed: number; scheduled: number; activeCount: number } {
  let completed = 0;
  let scheduled = 0;
  let activeCount = 0;

  for (const habit of habits) {
    if (habit.archived) continue;
    activeCount += 1;
    if (!isWeekdayScheduled(habit.weekdays, weekdayIndex(today))) continue;
    scheduled += 1;
    if (habit.completedOn.includes(today)) completed += 1;
  }

  return { completed, scheduled, activeCount };
}
