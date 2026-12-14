import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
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
  after(async () => {
    const user = await prisma.user.findUnique({ where: { email: demoEmail() } });
    if (user) await removeProbe(user.id);
    await prisma.$disconnect();
  });

  it("двойная отметка одного дня даёт одну строку и не теряется при правке названия", async () => {
    const user = await demoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const created = await createHabitRecord(user.id, probeDraft());
    assert.equal(created.ok, true);
    if (!created.ok) return;

    try {
      const day = civilDateUtc(today);
      const [first, second] = await Promise.all([
        insertHabitCompletion(created.data.id, day),
        insertHabitCompletion(created.data.id, day),
      ]);
      assert.ok(first === "created" || second === "created");

      const rows = await prisma.habitCompletion.findMany({
        where: { habitId: created.data.id },
      });
      assert.equal(rows.length, 1);
      assert.equal(isoFromDbDate(rows[0].completedOn), today);

      const renamed = await updateHabitRecord(user.id, created.data.id, {
        ...draft,
        title: `${created.data.id} название`.slice(0, 80),
        note: "заметка",
        color: "MOSS",
      });
      assert.equal(renamed.ok, true);
      assert.equal(
        await prisma.habitCompletion.count({ where: { habitId: created.data.id } }),
        1,
      );

      const removed = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      assert.equal(removed.ok, true);
      if (removed.ok) assert.equal(removed.data.completed, false);
      assert.equal(
        await prisma.habitCompletion.count({ where: { habitId: created.data.id } }),
        0,
      );

      const marked = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      assert.equal(marked.ok, true);
      if (marked.ok) {
        assert.equal(marked.data.completed, true);
        assert.equal(marked.data.streak >= 1, true);
      }
    } finally {
      await prisma.habit.deleteMany({ where: { id: created.data.id } });
    }
  });

  it("архив сохраняет отметки, возврат и удаление подчиняются правилам", async () => {
    const user = await demoUser();
    const created = await createHabitRecord(user.id, probeDraft());
    assert.equal(created.ok, true);
    if (!created.ok) return;

    try {
      const marked = await toggleHabitRecord(user.id, user.timezone, {
        habitId: created.data.id,
      });
      assert.equal(marked.ok, true);

      const blocked = await deleteHabitRecord(user.id, created.data.id);
      assert.equal(blocked.ok, false);
      if (!blocked.ok) assert.equal(blocked.error.code, "CONFLICT");

      const archived = await archiveHabitRecord(user.id, created.data.id);
      assert.equal(archived.ok, true);
      const stored = await prisma.habit.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      assert.ok(stored.archivedAt);
      assert.equal(
        await prisma.habitCompletion.count({ where: { habitId: created.data.id } }),
        1,
      );

      const restored = await restoreHabitRecord(user.id, created.data.id);
      assert.equal(restored.ok, true);
      const active = await prisma.habit.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      assert.equal(active.archivedAt, null);

      await archiveHabitRecord(user.id, created.data.id);
      const removed = await deleteHabitRecord(user.id, created.data.id);
      assert.equal(removed.ok, true);
      assert.equal(
        await prisma.habit.count({ where: { id: created.data.id } }),
        0,
      );
      assert.equal(
        await prisma.habitCompletion.count({ where: { habitId: created.data.id } }),
        0,
      );
    } finally {
      await prisma.habit.deleteMany({ where: { id: created.data.id } });
    }
  });
});
