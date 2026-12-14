import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { formatIsoDate } from "@/features/calendar/domain/time";
import { completionDayError } from "@/features/habits/domain/completion-day";
import { currentStreak, todayTotals } from "@/features/habits/domain/stats";
import { civilDateUtc } from "@/features/habits/domain/db-date";
import {
  ACTIVE_HABIT_LIMIT,
  ACTIVE_HABIT_LIMIT_MESSAGE,
} from "@/features/habits/schema";
import type { HabitFormValues, HabitToggleResult } from "@/features/habits/types";
import { actionFail, actionOk, type ActionResult } from "@/server/result";
import { prisma } from "@/server/db";
import { listUserHabits } from "@/features/habits/server/records";

function prismaCode(error: unknown): string | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code;
  return null;
}

function noteOrNull(note: string): string | null {
  return note.length > 0 ? note : null;
}

async function ownedHabit(userId: string, id: string) {
  return prisma.habit.findFirst({
    where: { id, userId },
  });
}

async function toggleSnapshot(
  userId: string,
  timeZone: string,
  habitId: string,
  day: string,
): Promise<ActionResult<HabitToggleResult>> {
  const today = formatIsoDate(new Date(), timeZone);
  const habits = await listUserHabits(userId);
  const habit = habits.find((item) => item.id === habitId);

  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  const progress = todayTotals(habits, today);

  return actionOk({
    completed: habit.completedOn.includes(day),
    progress: { completed: progress.completed, scheduled: progress.scheduled },
    streak: currentStreak(habit.completedOn, habit.weekdays, today),
  });
}

export async function toggleHabitRecord(
  userId: string,
  timeZone: string,
  input: { habitId: string; completedOn?: string },
): Promise<ActionResult<HabitToggleResult>> {
  const today = formatIsoDate(new Date(), timeZone);
  const day = input.completedOn ?? today;
  const habit = await ownedHabit(userId, input.habitId);

  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  const dayError = completionDayError(day, today, habit.weekdays);
  if (dayError) return actionFail("VALIDATION", dayError);

  const completedOn = civilDateUtc(day);
  const existing = await prisma.habitCompletion.findUnique({
    where: {
      habitId_completedOn: { habitId: habit.id, completedOn },
    },
  });

  if (existing) {
    try {
      await prisma.habitCompletion.delete({ where: { id: existing.id } });
    } catch (error) {
      if (prismaCode(error) !== "P2025") throw error;
    }
  } else {
    await insertHabitCompletion(habit.id, completedOn);
  }

  return toggleSnapshot(userId, timeZone, habit.id, day);
}

/** Повторная вставка того же дня не создаёт вторую строку. */
export async function insertHabitCompletion(
  habitId: string,
  completedOn: Date,
): Promise<"created" | "present"> {
  try {
    await prisma.habitCompletion.create({
      data: { habitId, completedOn },
    });
    return "created";
  } catch (error) {
    if (prismaCode(error) === "P2002") return "present";
    throw error;
  }
}

export async function createHabitRecord(
  userId: string,
  input: HabitFormValues,
): Promise<ActionResult<{ id: string }>> {
  return prisma.$transaction(async (tx) => {
    const active = await tx.habit.count({
      where: { userId, archivedAt: null },
    });

    if (active >= ACTIVE_HABIT_LIMIT) {
      return actionFail("VALIDATION", ACTIVE_HABIT_LIMIT_MESSAGE, {
        title: ACTIVE_HABIT_LIMIT_MESSAGE,
      });
    }

    const max = await tx.habit.aggregate({
      where: { userId },
      _max: { position: true },
    });

    const created = await tx.habit.create({
      data: {
        userId,
        title: input.title,
        note: noteOrNull(input.note),
        color: input.color,
        schedule: input.schedule,
        weekdays: input.weekdays,
        position: (max._max.position ?? -1) + 1,
      },
    });

    return actionOk({ id: created.id });
  });
}

export async function updateHabitRecord(
  userId: string,
  id: string,
  input: HabitFormValues,
): Promise<ActionResult<{ id: string }>> {
  const habit = await ownedHabit(userId, id);
  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  await prisma.habit.update({
    where: { id: habit.id },
    data: {
      title: input.title,
      note: noteOrNull(input.note),
      color: input.color,
      schedule: input.schedule,
      weekdays: input.weekdays,
    },
  });

  return actionOk({ id: habit.id });
}

export async function archiveHabitRecord(
  userId: string,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const habit = await ownedHabit(userId, id);
  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  if (!habit.archivedAt) {
    await prisma.habit.update({
      where: { id: habit.id },
      data: { archivedAt: new Date() },
    });
  }

  return actionOk({ id: habit.id });
}

export async function restoreHabitRecord(
  userId: string,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const habit = await ownedHabit(userId, id);
  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  if (!habit.archivedAt) return actionOk({ id: habit.id });

  return prisma.$transaction(async (tx) => {
    const active = await tx.habit.count({
      where: { userId, archivedAt: null },
    });

    if (active >= ACTIVE_HABIT_LIMIT) {
      return actionFail("CONFLICT", ACTIVE_HABIT_LIMIT_MESSAGE);
    }

    await tx.habit.update({
      where: { id: habit.id },
      data: { archivedAt: null },
    });

    return actionOk({ id: habit.id });
  });
}

export async function deleteHabitRecord(
  userId: string,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const habit = await ownedHabit(userId, id);
  if (!habit) return actionFail("NOT_FOUND", "Привычка не найдена.");

  if (!habit.archivedAt) {
    return actionFail("CONFLICT", "Удалить можно только из архива.");
  }

  await prisma.habit.delete({ where: { id: habit.id } });
  return actionOk({ id: habit.id });
}
