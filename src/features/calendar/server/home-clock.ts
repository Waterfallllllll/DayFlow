import "server-only";
import { io } from "next/cache";
import {
  formatHomeDate,
  formatIsoDate,
  greetingForHour,
  hourInTimeZone,
} from "@/features/calendar/domain/time";

export async function getHomeClock(timeZone: string) {
  await io();
  const now = new Date();

  return {
    greeting: greetingForHour(hourInTimeZone(now, timeZone)),
    dateLabel: formatHomeDate(now, timeZone),
    isoDate: formatIsoDate(now, timeZone),
  };
}
