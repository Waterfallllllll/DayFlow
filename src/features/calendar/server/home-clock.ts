import "server-only";
import { io } from "next/cache";
import {
  formatHomeDate,
  formatIsoDate,
  greetingForHour,
  hourInTimeZone,
  minuteInTimeZone,
} from "@/features/calendar/domain/time";

export async function getHomeClock(timeZone: string) {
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
}
