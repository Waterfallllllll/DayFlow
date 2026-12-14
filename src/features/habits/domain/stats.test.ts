import assert from "node:assert/strict";
import { describe, it } from "node:test";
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
    assert.equal(
      currentStreak([yesterday, dayBefore, threeBack], DAILY_MASK, today),
      3,
    );
  });

  it("обрывается на пустом запланированном дне", () => {
    assert.equal(currentStreak([yesterday], DAILY_MASK, today), 1);
    assert.equal(currentStreak([yesterday, threeBack], DAILY_MASK, today), 1);
  });

  it("включает сегодня, если сегодняшний день уже отмечен", () => {
    assert.equal(currentStreak([today, yesterday], DAILY_MASK, today), 2);
  });

  it("пропускает незапланированный четверг в маске понедельник/среда/пятница", () => {
    const friday = shiftWeekday(today, 4);
    const wednesday = addCalendarDays(friday, -2);
    const monday = addCalendarDays(friday, -4);

    assert.equal(weekdayIndex(friday), 4);
    assert.equal(weekdayIndex(wednesday), 2);
    assert.equal(weekdayIndex(monday), 0);
    assert.equal(currentStreak([wednesday, monday], MON_WED_FRI, friday), 2);
    assert.equal(
      currentStreak([friday, wednesday, monday], MON_WED_FRI, friday),
      3,
    );
    assert.equal(currentStreak([monday], MON_WED_FRI, friday), 0);
  });
});

describe("periodProgress", () => {
  it("не кладёт будущие дни недели в знаменатель", () => {
    const wednesday = shiftWeekday("2026-06-10", 2);
    const start = weekStart(wednesday);
    const progress = periodProgress([start], MON_WED_FRI, start, wednesday);

    assert.equal(weekdayIndex(start), 0);
    assert.equal(progress.scheduled, 2);
    assert.equal(progress.completed, 1);
  });
});
