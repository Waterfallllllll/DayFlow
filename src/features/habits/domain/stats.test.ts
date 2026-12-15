import { describe, expect, it } from "vitest";
import { addCalendarDays, weekStart, weekdayIndex } from "./civil-date";
import { DAILY_MASK } from "./schedule";
import { currentStreak, periodProgress } from "./stats";

const MON_WED_FRI = 21;

function shiftWeekday(iso: string, weekday: number): string {
  let cursor = iso;
  for (let guard = 0; guard < 7; guard += 1) {
    if (weekdayIndex(cursor) === weekday) return cursor;
    cursor = addCalendarDays(cursor, 1);
  }
  throw new Error("день недели не найден");
}

describe("currentStreak", () => {
  const today = "2026-06-10";
  const yesterday = addCalendarDays(today, -1);
  const dayBefore = addCalendarDays(today, -2);
  const threeBack = addCalendarDays(today, -3);

  it("считает три дня назад, если сегодня ещё не отмечен", () => {
    expect(currentStreak([yesterday, dayBefore, threeBack], DAILY_MASK, today)).toBe(3,);
  });

  it("обрывается на пустом запланированном дне", () => {
    expect(currentStreak([yesterday], DAILY_MASK, today)).toBe(1);
    expect(currentStreak([yesterday, threeBack], DAILY_MASK, today)).toBe(1);
  });

  it("включает сегодня, если сегодняшний день уже отмечен", () => {
    expect(currentStreak([today, yesterday], DAILY_MASK, today)).toBe(2);
  });

  it("пропускает незапланированный четверг в маске понедельник/среда/пятница", () => {
    const friday = shiftWeekday(today, 4);
    const wednesday = addCalendarDays(friday, -2);
    const monday = addCalendarDays(friday, -4);

    expect(weekdayIndex(friday)).toBe(4);
    expect(weekdayIndex(wednesday)).toBe(2);
    expect(weekdayIndex(monday)).toBe(0);
    expect(currentStreak([wednesday, monday], MON_WED_FRI, friday)).toBe(2);
    expect(currentStreak([friday, wednesday, monday], MON_WED_FRI, friday)).toBe(3,);
    expect(currentStreak([monday], MON_WED_FRI, friday)).toBe(0);
  });
});

describe("periodProgress", () => {
  it("не кладёт будущие дни недели в знаменатель", () => {
    const wednesday = shiftWeekday("2026-06-10", 2);
    const start = weekStart(wednesday);
    const progress = periodProgress([start], MON_WED_FRI, start, wednesday);

    expect(weekdayIndex(start)).toBe(0);
    expect(progress.scheduled).toBe(2);
    expect(progress.completed).toBe(1);
  });
});
