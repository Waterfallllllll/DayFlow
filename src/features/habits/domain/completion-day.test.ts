import { describe, expect, it } from "vitest";
import { addCalendarDays, weekdayIndex } from "./civil-date";
import { completionDayError } from "./completion-day";
import { DAILY_MASK } from "./schedule";

describe("completionDayError", () => {
  const today = "2026-06-10";

  it("пускает сегодня и день 29 суток назад", () => {
    expect(completionDayError(today, today, DAILY_MASK)).toBe(null);
    expect(completionDayError(addCalendarDays(today, -29), today, DAILY_MASK)).toBe(null,);
  });

  it("отклоняет будущее и день старше окна карточки", () => {
    expect(completionDayError(addCalendarDays(today, 1), today, DAILY_MASK)).toBe("Этот день ещё не наступил.",);
    expect(completionDayError(addCalendarDays(today, -30), today, DAILY_MASK)).toBe("Можно поправить только последние 30 дней.",);
  });

  it("отклоняет день вне текущей маски", () => {
    let sunday = today;
    while (weekdayIndex(sunday) !== 6) sunday = addCalendarDays(sunday, -1);
    expect(completionDayError(sunday, today, 1)).toBe("В этот день привычка не запланирована.",);
  });
});
