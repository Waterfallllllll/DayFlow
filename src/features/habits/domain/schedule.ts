/** Понедельник — бит 0, воскресенье — бит 6. Каждый день — 127. */
export const DAILY_MASK = 127;

export function isWeekdayScheduled(mask: number, weekday: number): boolean {
  return (mask & (1 << weekday)) !== 0;
}
