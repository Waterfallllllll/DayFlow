import { afterAll, describe, expect, it } from "vitest";
import { addIsoDays } from "@/features/calendar/domain/dates";
import { formatIsoDate, zonedWallTime } from "@/features/calendar/domain/time";
import {
  createEventRecord,
  deleteEventRecord,
  listEventsInRange,
  updateEventRecord,
} from "@/features/calendar/server/events";
import type { EventFormValues } from "@/features/calendar/types";
import { updateProfileRecord } from "@/server/user/profile";
import { prisma } from "@/server/db";

const PROBE = "Проверка события ";

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

function draft(partial: Partial<EventFormValues> & Pick<EventFormValues, "title">): EventFormValues {
  return {
    description: "",
    allDay: false,
    category: "WORK",
    startDate: "2026-06-11",
    startHour: 10,
    startMinute: 0,
    endDate: "2026-06-11",
    endHour: 11,
    endMinute: 0,
    ...partial,
  };
}

async function demoUser() {
  return prisma.user.findUniqueOrThrow({ where: { email: demoEmail() } });
}

async function removeProbe(userId: string) {
  await prisma.event.deleteMany({
    where: { userId, title: { startsWith: PROBE } },
  });
}

describe("события календаря", () => {
  afterAll(async () => {
    const user = await prisma.user.findUnique({ where: { email: demoEmail() } });
    if (user) await removeProbe(user.id);
    await prisma.$disconnect();
  });

  it("созданное событие читается в своём дне и не попадает в другой", async () => {
    const user = await demoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const tomorrow = addIsoDays(today, 1);
    const title = `${PROBE}${crypto.randomUUID()}`;
    const created = await createEventRecord(
      user.id,
      user.timezone,
      draft({
        title,
        description: "заметка",
        startDate: tomorrow,
        endDate: tomorrow,
        startHour: 10,
        startMinute: 0,
        endHour: 11,
        endMinute: 15,
      }),
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    try {
      const found = await listEventsInRange(user.id, user.timezone, tomorrow, tomorrow);
      const event = found.find((item) => item.id === created.data.id);
      expect(event).toBeDefined();
      if (!event) return;
      expect(event.title).toBe(title);
      expect(event.description).toBe("заметка");
      expect(event.startHour).toBe(10);
      expect(event.startMinute).toBe(0);
      expect(event.endHour).toBe(11);
      expect(event.endMinute).toBe(15);

      const stored = await prisma.event.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      expect(stored.startsAt.toISOString()).toBe(new Date(zonedWallTime(tomorrow, 10, 0, user.timezone).getTime()).toISOString(),);

      const elsewhere = await listEventsInRange(
        user.id,
        user.timezone,
        addIsoDays(tomorrow, 2),
        addIsoDays(tomorrow, 2),
      );
      expect(elsewhere.some((item) => item.id === created.data.id)).toBe(false,);

      const renamed = `${PROBE}правка ${crypto.randomUUID()}`;
      const updated = await updateEventRecord(user.id, user.timezone, created.data.id, {
        ...draft({ title: renamed, startDate: tomorrow, endDate: tomorrow }),
      });
      expect(updated.ok).toBe(true);
      const afterUpdate = await listEventsInRange(user.id, user.timezone, tomorrow, tomorrow);
      expect(afterUpdate.find((item) => item.id === created.data.id)?.title).toBe(renamed,);

      const removed = await deleteEventRecord(user.id, created.data.id);
      expect(removed.ok).toBe(true);
      const afterDelete = await listEventsInRange(user.id, user.timezone, tomorrow, tomorrow);
      expect(afterDelete.some((item) => item.id === created.data.id)).toBe(false,);
    } finally {
      await prisma.event.deleteMany({ where: { id: created.data.id } });
    }
  });

  it("поздний вечер не попадает в следующий местный день, а полночь после него попадает", async () => {
    const user = await demoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const tomorrow = addIsoDays(today, 1);
    const late = await createEventRecord(
      user.id,
      user.timezone,
      draft({
        title: `${PROBE}вечер ${crypto.randomUUID()}`,
        startDate: today,
        endDate: today,
        startHour: 23,
        startMinute: 0,
        endHour: 23,
        endMinute: 30,
      }),
    );
    const early = await createEventRecord(
      user.id,
      user.timezone,
      draft({
        title: `${PROBE}ночь ${crypto.randomUUID()}`,
        startDate: tomorrow,
        endDate: tomorrow,
        startHour: 0,
        startMinute: 15,
        endHour: 1,
        endMinute: 0,
      }),
    );
    expect(late.ok).toBe(true);
    expect(early.ok).toBe(true);
    if (!late.ok || !early.ok) return;

    try {
      const nextDay = await listEventsInRange(user.id, user.timezone, tomorrow, tomorrow);
      expect(nextDay.some((item) => item.id === late.data.id)).toBe(false,);
      expect(nextDay.some((item) => item.id === early.data.id)).toBe(true,);
    } finally {
      await prisma.event.deleteMany({
        where: { id: { in: [late.data.id, early.data.id] } },
      });
    }
  });

  it("смена пояса сохраняется, стенные 10:00 в UTC остаются 10:00Z", async () => {
    const user = await demoUser();
    const originalName = user.displayName;
    const originalZone = user.timezone;

    try {
      const saved = await updateProfileRecord(user.id, {
        displayName: originalName,
        timezone: "UTC",
      });
      expect(saved.ok).toBe(true);

      const fresh = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
      expect(fresh.timezone).toBe("UTC");

      const created = await createEventRecord(
        user.id,
        "UTC",
        draft({
          title: `${PROBE}пояс ${crypto.randomUUID()}`,
          startDate: "2026-06-15",
          endDate: "2026-06-15",
        }),
      );
      expect(created.ok).toBe(true);
      if (!created.ok) return;

      const stored = await prisma.event.findUniqueOrThrow({
        where: { id: created.data.id },
      });
      expect(stored.startsAt.toISOString()).toBe("2026-06-15T10:00:00.000Z");

      const listed = await listEventsInRange(user.id, "UTC", "2026-06-15", "2026-06-15");
      expect(listed.find((item) => item.id === created.data.id)?.startHour).toBe(10);
      await prisma.event.delete({ where: { id: created.data.id } });
    } finally {
      await prisma.user.update({
        where: { id: user.id },
        data: { displayName: originalName, timezone: originalZone },
      });
    }
  });
});
