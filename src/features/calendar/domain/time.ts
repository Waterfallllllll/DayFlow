export const TIME_ZONES = [
  { id: "Europe/Kaliningrad", label: "Калининград" },
  { id: "Europe/Moscow", label: "Москва" },
  { id: "Asia/Yekaterinburg", label: "Екатеринбург" },
  { id: "Asia/Novosibirsk", label: "Новосибирск" },
  { id: "Asia/Vladivostok", label: "Владивосток" },
  { id: "UTC", label: "UTC" },
] as const;

export type TimeZoneId = (typeof TIME_ZONES)[number]["id"];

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

export function formatIsoDate(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).formatToParts(instant);

  return `${part(parts, "year")}-${part(parts, "month")}-${part(parts, "day")}`;
}
