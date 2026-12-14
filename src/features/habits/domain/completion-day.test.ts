import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addCalendarDays, weekdayIndex } from "./civil-date";
import { completionDayError } from "./completion-day";
import { DAILY_MASK } from "./schedule";

describe("completionDayError", () => {
  const today = "2026-06-10";

  it("пускает сегодня и день 29 суток назад", () => {
    assert.equal(completionDayError(today, today, DAILY_MASK), null);
    assert.equal(
      completionDayError(addCalendarDays(today, -29), today, DAILY_MASK),
      null,
    );
  });

  it("отклоняет будущее и день старше окна карточки", () => {
    assert.equal(
      completionDayError(addCalendarDays(today, 1), today, DAILY_MASK),
      "Этот день ещё не наступил.",
    );
    assert.equal(
      completionDayError(addCalendarDays(today, -30), today, DAILY_MASK),
      "Можно поправить только последние 30 дней.",
    );
  });

  it("отклоняет день вне текущей маски", () => {
    let sunday = today;
    while (weekdayIndex(sunday) !== 6) sunday = addCalendarDays(sunday, -1);
    assert.equal(
      completionDayError(sunday, today, 1),
      "В этот день привычка не запланирована.",
    );
  });
});
