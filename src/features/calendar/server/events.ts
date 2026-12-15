import "server-only";

import { Prisma } from "@/generated/prisma/client";
import {
  bufferedRangeInstants,
  eventFromInstants,
  eventInstants,
  overlapsLocalRange,
} from "@/features/calendar/domain/events";
import type { CalendarEvent, EventFormValues } from "@/features/calendar/types";
import { actionFail, actionOk, type ActionResult } from "@/server/result";
import { prisma } from "@/server/db";

function violationMessage(error: unknown): string {
  if (!error || typeof error !== "object" || !("message" in error)) return "";
  return typeof error.message === "string" ? error.message : "";
}

function constraintFailure(error: unknown): ActionResult<{ id: string }> | null {
  const message = violationMessage(error);
  if (message.includes("Event_title_not_blank")) {
    return actionFail("VALIDATION", "Введите название.", { title: "Введите название." });
  }
  if (message.includes("Event_interval")) {
    return actionFail("VALIDATION", "Событие не длиннее 14 суток.", {
      end: "Событие не длиннее 14 суток.",
    });
  }
  return null;
}

function rethrowUnlessInterval(error: unknown): ActionResult<{ id: string }> {
  const failure = constraintFailure(error);
  if (failure) return failure;
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return actionFail("NOT_FOUND", "Событие не найдено.");
  }
  throw error;
}

function eventData(input: EventFormValues, timeZone: string) {
  const bounds = eventInstants(input, timeZone);
  return {
    title: input.title,
    description: input.description.length > 0 ? input.description : null,
    startsAt: bounds.startsAt,
    endsAt: bounds.endsAt,
    allDay: input.allDay,
    category: input.category,
  };
}

async function ownedEvent(userId: string, id: string) {
  return prisma.event.findFirst({ where: { id, userId } });
}

export async function createEventRecord(
  userId: string,
  timeZone: string,
  input: EventFormValues,
): Promise<ActionResult<{ id: string }>> {
  try {
    const row = await prisma.event.create({
      data: { userId, ...eventData(input, timeZone) },
    });
    return actionOk({ id: row.id });
  } catch (error) {
    return rethrowUnlessInterval(error);
  }
}

export async function updateEventRecord(
  userId: string,
  timeZone: string,
  id: string,
  input: EventFormValues,
): Promise<ActionResult<{ id: string }>> {
  const existing = await ownedEvent(userId, id);
  if (!existing) return actionFail("NOT_FOUND", "Событие не найдено.");

  try {
    await prisma.event.update({
      where: { id: existing.id },
      data: eventData(input, timeZone),
    });
  } catch (error) {
    return rethrowUnlessInterval(error);
  }

  return actionOk({ id: existing.id });
}

export async function deleteEventRecord(
  userId: string,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const existing = await ownedEvent(userId, id);
  if (!existing) return actionFail("NOT_FOUND", "Событие не найдено.");

  try {
    await prisma.event.delete({ where: { id: existing.id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return actionFail("NOT_FOUND", "Событие не найдено.");
    }
    throw error;
  }

  return actionOk({ id: existing.id });
}

export async function listEventsInRange(
  userId: string,
  timeZone: string,
  startIso: string,
  endIso: string,
): Promise<CalendarEvent[]> {
  const window = bufferedRangeInstants(startIso, endIso, timeZone);
  const rows = await prisma.event.findMany({
    where: {
      userId,
      startsAt: { lt: window.to },
      endsAt: { gt: window.from },
    },
    orderBy: [{ startsAt: "asc" }, { title: "asc" }],
  });

  return rows
    .map((row) => eventFromInstants(row, timeZone))
    .filter((event) => overlapsLocalRange(event, startIso, endIso));
}

export async function listUpcomingEvents(
  userId: string,
  timeZone: string,
  limit: number,
): Promise<CalendarEvent[]> {
  const rows = await prisma.event.findMany({
    where: { userId, endsAt: { gt: new Date() } },
    orderBy: [{ startsAt: "asc" }, { title: "asc" }],
    take: limit,
  });

  return rows.map((row) => eventFromInstants(row, timeZone));
}
