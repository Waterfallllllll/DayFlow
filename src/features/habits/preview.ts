import {
  addCalendarDays,
  monthStart,
  weekStart,
  weekdayIndex,
} from "@/features/habits/domain/civil-date";
import { DAILY_MASK, isWeekdayScheduled } from "@/features/habits/domain/schedule";
import { currentStreak, periodProgress } from "@/features/habits/domain/stats";
import type { HabitCalendarDay, HabitDraft } from "@/features/habits/types";

const WEEKDAYS_MASK = 31;
const MON_WED_FRI_MASK = 21;

function completedRun(
  today: string,
  mask: number,
  count: number,
  includeToday: boolean,
): string[] {
  const dates: string[] = [];
  let cursor = includeToday ? today : addCalendarDays(today, -1);

  for (let guard = 0; guard < 400 && dates.length < count; guard += 1) {
    if (isWeekdayScheduled(mask, weekdayIndex(cursor))) {
      dates.push(cursor);
    }
    cursor = addCalendarDays(cursor, -1);
  }

  return dates;
}

export function previewHabits(todayIso: string): HabitDraft[] {
  return [
    {
      id: "water",
      title: "Выпить воду",
      note: "",
      color: "BLUE",
      schedule: "DAILY",
      weekdays: DAILY_MASK,
      archived: false,
      completedOn: completedRun(todayIso, DAILY_MASK, 6, false),
      position: 0,
    },
    {
      id: "walk",
      title: "Прогулка",
      note: "",
      color: "MOSS",
      schedule: "DAILY",
      weekdays: DAILY_MASK,
      archived: false,
      completedOn: completedRun(todayIso, DAILY_MASK, 2, false),
      position: 1,
    },
    {
      id: "reading",
      title: "Чтение",
      note: "Двадцать страниц",
      color: "AMBER",
      schedule: "WEEKDAYS",
      weekdays: WEEKDAYS_MASK,
      archived: false,
      completedOn: completedRun(todayIso, WEEKDAYS_MASK, 4, true),
      position: 2,
    },
    {
      id: "training",
      title: "Тренировка",
      note: "",
      color: "ROSE",
      schedule: "WEEKDAYS",
      weekdays: MON_WED_FRI_MASK,
      archived: false,
      completedOn: completedRun(todayIso, MON_WED_FRI_MASK, 3, false),
      position: 3,
    },
  ];
}

export function habitMask(habit: Pick<HabitDraft, "weekdays">): number {
  return habit.weekdays;
}

export type HabitView = {
  scheduledToday: boolean;
  completedToday: boolean;
  streak: number;
  weekLabel: string;
  monthLabel: string;
};

export function habitView(habit: HabitDraft, todayIso: string): HabitView {
  const mask = habitMask(habit);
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
  const mask = habitMask(habit);

  return days.map((day) => ({
    ...day,
    dayNumber: Number(day.iso.slice(8, 10)),
    scheduled: isWeekdayScheduled(mask, day.weekday),
    completed: completed.has(day.iso),
    isToday: day.iso === todayIso,
  }));
}

export function findPreviewHabit(
  todayIso: string,
  id: string,
): HabitDraft | undefined {
  return previewHabits(todayIso).find((habit) => habit.id === id);
}
