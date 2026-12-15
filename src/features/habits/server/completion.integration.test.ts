import { afterAll, describe, expect, it } from "vitest";
import { formatIsoDate } from "@/features/calendar/domain/time";
import { civilDateUtc, isoFromDbDate } from "@/features/habits/domain/db-date";
import {
  archiveHabitRecord,
  createHabitRecord,
  deleteHabitRecord,
  insertHabitCompletion,
  restoreHabitRecord,
  toggleHabitRecord,
  updateHabitRecord,
} from "@/features/habits/server/habits";
import { DAILY_MASK } from "@/features/habits/domain/schedule";
import { prisma } from "@/server/db";

const draft = {
  note: "",
  color: "VIOLET",
  schedule: "DAILY",
  weekdays: DAILY_MASK,
} as const;

function probeDraft() {
  return {
    ...draft,
    title: `Проверка отметки ${crypto.randomUUID()}`,
  };
}

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

async function demoUser() {
  return prisma.user.findUniqueOrThrow({ where: { email: demoEmail() } });
}

async function removeProbe(userId: string) {
  await prisma.habit.deleteMany({
    where: { userId, title: { startsWith: "Проверка отметки " } },
  });
}

describe("отметка привычки", () => {
  afterAll(async () => {
    const user = await prisma.user.findUnique({ where: { email: demoEmail() } });
    if (user) await removeProbe(user.id);
    await prisma.$disconnect();
  });

  it("двойная отметка одного дня даёт одну строку и не теряется при правке названия", async () => {
    const user = await demoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const created = await createHabitRecord(user.id, probeDraft());
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    try {
      const day = civilDateUtc(today);
      const [first, second] = await Promise.all([
        insertHabitCompletion(created.data.id, day),
        insertHabitCompletion(created.data.id, day),
      ]);
      expect(first === "created" || second === "created").toBeTruthy();

      const rows = await prisma.habitCompletion.findMany({
        where: { habitId: created.data.id },
      });
      expect(rows.length).toBe(1);
      expect(isoFromDbDate(rows[0].completedOn)).toBe(today);

      const renamed = await updateHabitRecord(user.id, created.data.id, {
        ...draft,
        title: `${created.data.id} название`.slice(0, 80),
        note: "заметка",
        color: "MOSS",
      });
      expect(renamed.ok).toBe(true);
      expect(await prisma.habitCompletion.count({ where: { habitId: created.data.id } })).toBe(1,);

      const removed = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      expect(removed.ok).toBe(true);
      if (removed.ok) expect(removed.data.completed).toBe(false);
      expect(await prisma.habitCompletion.count({ where: { habitId: created.data.id } })).toBe(0,);

      const marked = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      expect(marked.ok).toBe(true);
      if (marked.ok) {
        expect(marked.data.completed).toBe(true);
        expect(marked.data.streak >= 1).toBe(true);
      }
    } finally {
      await prisma.habit.deleteMany({ where: { id: created.data.id } });
    }
  });

  it("архив сохраняет отметки, возврат и удаление подчиняются правилам", async () => {
    const user = await demoUser();
    const created = await createHabitRecord(user.id, probeDraft());
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    try {
      const marked = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      expect(marked.ok).toBe(true);

      const blocked = await deleteHabitRecord(user.id, created.data.id);
      expect(blocked.ok).toBe(false);
      if (!blocked.ok) expect(blocked.error.code).toBe("CONFLICT");

      const archived = await archiveHabitRecord(user.id, created.data.id);
      expect(archived.ok).toBe(true);
      const stored = await prisma.habit.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      expect(stored.archivedAt).toBeTruthy();
      expect(await prisma.habitCompletion.count({ where: { habitId: created.data.id } })).toBe(1,);

      const restored = await restoreHabitRecord(user.id, created.data.id);
      expect(restored.ok).toBe(true);
      const active = await prisma.habit.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      expect(active.archivedAt).toBe(null);

      await archiveHabitRecord(user.id, created.data.id);
      const removed = await deleteHabitRecord(user.id, created.data.id);
      expect(removed.ok).toBe(true);
      expect(await prisma.habit.count({ where: { id: created.data.id } })).toBe(0,);
      expect(await prisma.habitCompletion.count({ where: { habitId: created.data.id } })).toBe(0,);
    } finally {
      await prisma.habit.deleteMany({ where: { id: created.data.id } });
    }
  });
});
