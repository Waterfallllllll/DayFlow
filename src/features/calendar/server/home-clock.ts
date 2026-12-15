import "server-only";

import { cache } from "react";
import { io } from "next/cache";
import {
  formatHomeDate,
  formatIsoDate,
  greetingForHour,
  hourInTimeZone,
  minuteInTimeZone,
} from "@/features/calendar/domain/time";

/** Один снимок «сейчас» на запрос: шапка и лента не дублируют расчёт. */
export const getHomeClock = cache(async (timeZone: string) => {
  await io();
  const now = new Date();
  const hour = hourInTimeZone(now, timeZone);

  return {
    greeting: greetingForHour(hour),
    dateLabel: formatHomeDate(now, timeZone),
    isoDate: formatIsoDate(now, timeZone),
    nowIso: now.toISOString(),
    hour,
    minute: minuteInTimeZone(now, timeZone),
  };
});
