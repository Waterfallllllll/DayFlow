import "server-only";

import { io } from "next/cache";
import { isIsoDate } from "@/features/calendar/domain/dates";
import {
  listEventsInRange,
  listUpcomingEvents,
} from "@/features/calendar/server/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { getDemoUser } from "@/server/user/get-demo-user";

export async function getEventsInRange(
  startIso: string,
  endIso: string,
): Promise<CalendarEvent[]> {
  await io();
  if (!isIsoDate(startIso) || !isIsoDate(endIso) || startIso > endIso) return [];

  const user = await getDemoUser();
  return listEventsInRange(user.id, user.timezone, startIso, endIso);
}

export async function getUpcomingEvents(limit: number): Promise<CalendarEvent[]> {
  await io();
  if (!Number.isInteger(limit) || limit < 1) return [];

  const user = await getDemoUser();
  return listUpcomingEvents(user.id, user.timezone, limit);
}
