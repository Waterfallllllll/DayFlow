import "server-only";

import { io } from "next/cache";
import { z } from "zod";
import { formatIsoDate } from "@/features/calendar/domain/time";
import { weekdayIndex } from "@/features/habits/domain/civil-date";
import { isWeekdayScheduled } from "@/features/habits/domain/schedule";
import { todayTotals } from "@/features/habits/domain/stats";
import {
  habitCompletionsInclude,
  listUserHabits,
  toHabitDraft,
} from "@/features/habits/server/records";
import type { HabitDetail, HabitTodayPanel } from "@/features/habits/types";
import { prisma } from "@/server/db";
import { getDemoUser } from "@/server/user/get-demo-user";

export async function getHabitList() {
  const user = await getDemoUser();
  return listUserHabits(user.id);
}

export async function getTodayHabits(): Promise<HabitTodayPanel> {
  await io();
  const user = await getDemoUser();
  const today = formatIsoDate(new Date(), user.timezone);
  const habits = await listUserHabits(user.id);
  const totals = todayTotals(habits, today);
  const weekday = weekdayIndex(today);

  return {
    today,
    activeCount: totals.activeCount,
    completed: totals.completed,
    scheduled: totals.scheduled,
    habits: habits.filter(
      (habit) =>
        !habit.archived && isWeekdayScheduled(habit.weekdays, weekday),
    ),
  };
}

export async function getHabitDetail(id: string): Promise<HabitDetail | null> {
  if (!z.uuid().safeParse(id).success) return null;

  const user = await getDemoUser();
  const row = await prisma.habit.findFirst({
    where: { id, userId: user.id },
    include: habitCompletionsInclude(),
  });

  return row ? toHabitDraft(row) : null;
}
