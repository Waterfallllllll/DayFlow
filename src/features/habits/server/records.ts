import "server-only";

import { prisma } from "@/server/db";
import { isoFromDbDate } from "@/features/habits/domain/db-date";
import type { HabitDraft } from "@/features/habits/types";

/** Серия в домене обходит не больше 400 дней — старше для UI не нужно. */
export const COMPLETION_LOOKBACK_DAYS = 420;

type HabitRow = {
  id: string;
  title: string;
  note: string | null;
  color: HabitDraft["color"];
  schedule: HabitDraft["schedule"];
  weekdays: number;
  archivedAt: Date | null;
  position: number;
  completions: { completedOn: Date }[];
};

function completionLookbackSince(): Date {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - COMPLETION_LOOKBACK_DAYS);
  since.setUTCHours(0, 0, 0, 0);
  return since;
}

export function habitCompletionsInclude() {
  return {
    completions: {
      where: { completedOn: { gte: completionLookbackSince() } },
      select: { completedOn: true },
      orderBy: { completedOn: "desc" as const },
    },
  };
}

export function toHabitDraft(row: HabitRow): HabitDraft {
  return {
    id: row.id,
    title: row.title,
    note: row.note ?? "",
    color: row.color,
    schedule: row.schedule,
    weekdays: row.weekdays,
    archived: row.archivedAt !== null,
    completedOn: row.completions.map((item) => isoFromDbDate(item.completedOn)),
    position: row.position,
  };
}

export async function listUserHabits(userId: string): Promise<HabitDraft[]> {
  const rows = await prisma.habit.findMany({
    where: { userId },
    orderBy: { position: "asc" },
    include: habitCompletionsInclude(),
  });

  return rows.map(toHabitDraft);
}
