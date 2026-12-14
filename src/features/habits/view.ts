import {
  monthStart,
  weekStart,
  weekdayIndex,
} from "@/features/habits/domain/civil-date";
import { isWeekdayScheduled } from "@/features/habits/domain/schedule";
import { currentStreak, periodProgress } from "@/features/habits/domain/stats";
import type { HabitCalendarDay, HabitDraft } from "@/features/habits/types";

export type HabitView = {
  scheduledToday: boolean;
  completedToday: boolean;
  streak: number;
  weekLabel: string;
  monthLabel: string;
};

export function habitView(habit: HabitDraft, todayIso: string): HabitView {
  const mask = habit.weekdays;
  const week = periodProgress(
    habit.completedOn,
    mask,
    weekStart(todayIso),
    todayIso,
  );
  const month = periodProgress(
    habit.completedOn,
    mask,
    monthStart(todayIso),
    todayIso,
  );

  return {
    scheduledToday: isWeekdayScheduled(mask, weekdayIndex(todayIso)),
    completedToday: habit.completedOn.includes(todayIso),
    streak: currentStreak(habit.completedOn, mask, todayIso),
    weekLabel: `${week.completed} из ${week.scheduled} дней на этой неделе`,
    monthLabel: `${month.completed} из ${month.scheduled} дней в этом месяце`,
  };
}

export function toggleCompletedOn(dates: string[], iso: string): string[] {
  return dates.includes(iso) ? dates.filter((day) => day !== iso) : [...dates, iso];
}

export type HabitHistoryCell = HabitCalendarDay & {
  dayNumber: number;
  scheduled: boolean;
  completed: boolean;
  isToday: boolean;
};

export function habitHistory(
  habit: HabitDraft,
  days: readonly HabitCalendarDay[],
  todayIso: string,
): HabitHistoryCell[] {
  const completed = new Set(habit.completedOn);

  return days.map((day) => ({
    ...day,
    dayNumber: Number(day.iso.slice(8, 10)),
    scheduled: isWeekdayScheduled(habit.weekdays, day.weekday),
    completed: completed.has(day.iso),
    isToday: day.iso === todayIso,
  }));
}
