import "server-only";

import { prisma } from "@/server/db";
import { isoFromDbDate } from "@/features/habits/domain/db-date";
import type { HabitDraft } from "@/features/habits/types";

const habitInclude = {
  completions: { select: { completedOn: true } },
} as const;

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
    include: habitInclude,
  });

  return rows.map(toHabitDraft);
}
