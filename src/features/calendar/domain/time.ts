import { TZDate } from "@date-fns/tz";

export const TIME_ZONES = [
  { id: "Europe/Kaliningrad", label: "Калининград" },
  { id: "Europe/Moscow", label: "Москва" },
  { id: "Asia/Yekaterinburg", label: "Екатеринбург" },
  { id: "Asia/Novosibirsk", label: "Новосибирск" },
  { id: "Asia/Vladivostok", label: "Владивосток" },
  { id: "UTC", label: "UTC" },
] as const;

export type TimeZoneId = (typeof TIME_ZONES)[number]["id"];

const TIME_ZONE_IDS = new Set<string>(TIME_ZONES.map((zone) => zone.id));

export function isTimeZoneId(value: string): value is TimeZoneId {
  return TIME_ZONE_IDS.has(value);
}

export function greetingForHour(hour: number): string {
  if (hour >= 5 && hour <= 11) return "Доброе утро";
  if (hour >= 12 && hour <= 17) return "Добрый день";
  if (hour >= 18 && hour <= 23) return "Добрый вечер";
  return "Доброй ночи";
}

function part(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return parts.find((item) => item.type === type)?.value ?? "";
}

export function hourInTimeZone(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(instant);

  const hour = Number(part(parts, "hour"));
  return hour === 24 ? 0 : hour;
}

export function minuteInTimeZone(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    minute: "2-digit",
    timeZone,
  }).formatToParts(instant);

  return Number(part(parts, "minute"));
}

export function formatClock(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function formatHomeDate(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).formatToParts(instant);

  const weekday = part(parts, "weekday").toLocaleLowerCase("ru-RU");
  const day = part(parts, "day");
  const month = part(parts, "month").toLocaleLowerCase("ru-RU");

  return `${weekday}, ${day} ${month}`;
}

export function formatDayMonth(isoDate: string, timeZone: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const instant = new Date(Date.UTC(year, month - 1, day, 12));
  const parts = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    timeZone,
  }).formatToParts(instant);

  const dayLabel = part(parts, "day");
  const monthLabel = part(parts, "month").toLocaleLowerCase("ru-RU");

  return `${dayLabel} ${monthLabel}`;
}

function civilInstant(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

/** Полная дата уже собранного календарного дня: «понедельник, 14 декабря». */
export function formatCivilDate(isoDate: string): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).formatToParts(civilInstant(isoDate));

  const weekday = part(parts, "weekday").toLocaleLowerCase("ru-RU");
  const day = part(parts, "day");
  const month = part(parts, "month").toLocaleLowerCase("ru-RU");

  return `${weekday}, ${day} ${month}`;
}

export function formatWeekdayShort(isoDate: string): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    weekday: "short",
    timeZone: "UTC",
  }).formatToParts(civilInstant(isoDate));

  return part(parts, "weekday").replace(".", "").toLocaleLowerCase("ru-RU");
}

export function formatMonthTitle(isoDate: string): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(civilInstant(isoDate));

  const month = part(parts, "month").toLocaleLowerCase("ru-RU");
  const year = part(parts, "year");

  return `${month} ${year}`;
}

export function formatWeekTitle(startIso: string, endIso: string): string {
  const sameMonth = startIso.slice(0, 7) === endIso.slice(0, 7);

  if (sameMonth) {
    const startDay = Number(startIso.slice(8, 10));
    return `${startDay}–${formatDayMonth(endIso, "UTC")}`;
  }

  const startLabel = formatDayMonth(startIso, "UTC");
  const endLabel = formatDayMonth(endIso, "UTC");

  if (startIso.slice(0, 4) === endIso.slice(0, 4)) {
    return `${startLabel} – ${endLabel}`;
  }

  return `${startLabel} ${startIso.slice(0, 4)} – ${endLabel} ${endIso.slice(0, 4)}`;
}

/** Стенные дата и время в поясе человека как мгновение UTC. */
export function zonedWallTime(
  isoDate: string,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new TZDate(year, month - 1, day, hour, minute, timeZone);
}

export function formatIsoDate(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).formatToParts(instant);

  return `${part(parts, "year")}-${part(parts, "month")}-${part(parts, "day")}`;
}

function shiftCivilDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  const nextYear = shifted.getUTCFullYear();
  const nextMonth = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(shifted.getUTCDate()).padStart(2, "0");

  return `${nextYear}-${nextMonth}-${nextDay}`;
}

/** Полуинтервал текущих локальных суток в поясе человека: [start, end). */
export function localDayBounds(
  instant: Date,
  timeZone: string,
): { start: Date; end: Date } {
  const day = formatIsoDate(instant, timeZone);
  return {
    start: zonedWallTime(day, 0, 0, timeZone),
    end: zonedWallTime(shiftCivilDate(day, 1), 0, 0, timeZone),
  };
}

/** Время публикации в поясе человека: «18:40», «вчера, 09:15» или «14 декабря, 18:40». */
export function formatPublishedAt(
  publishedIso: string,
  nowIso: string,
  timeZone: string,
): string {
  const published = new Date(publishedIso);
  const now = new Date(nowIso);
  const time = formatClock(
    hourInTimeZone(published, timeZone),
    minuteInTimeZone(published, timeZone),
  );
  const publishedDay = formatIsoDate(published, timeZone);
  const today = formatIsoDate(now, timeZone);

  if (publishedDay === today) return time;
  if (publishedDay === shiftCivilDate(today, -1)) return `вчера, ${time}`;

  return `${formatDayMonth(publishedDay, timeZone)}, ${time}`;
}
