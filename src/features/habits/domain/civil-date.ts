export function addCalendarDays(iso: string, delta: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + delta));
  const nextYear = date.getUTCFullYear();
  const nextMonth = String(date.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(date.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

/** Понедельник — 0, воскресенье — 6. */
export function weekdayIndex(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return (jsDay + 6) % 7;
}

export function weekStart(today: string): string {
  return addCalendarDays(today, -weekdayIndex(today));
}

export function monthStart(today: string): string {
  return `${today.slice(0, 8)}01`;
}
