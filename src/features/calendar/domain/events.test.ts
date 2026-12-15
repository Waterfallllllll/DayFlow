import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  eventFromInstants,
  eventInstants,
  overlapsLocalRange,
} from "@/features/calendar/domain/events";
import type { EventFormValues } from "@/features/calendar/types";

const day: EventFormValues = {
  title: "День",
  description: "",
  allDay: true,
  category: "FOCUS",
  startDate: "2026-01-15",
  startHour: 9,
  startMinute: 30,
  endDate: "2026-01-16",
  endHour: 18,
  endMinute: 0,
};

describe("границы события", () => {
  it("весь день хранится полуинтервалом местных полуночей и читается обратно", () => {
    const bounds = eventInstants(day, "Europe/Moscow");

    assert.equal(bounds.startsAt.toISOString(), "2026-01-14T21:00:00.000Z");
    assert.equal(bounds.endsAt.toISOString(), "2026-01-16T21:00:00.000Z");

    const back = eventFromInstants(
      {
        id: "day",
        title: day.title,
        description: null,
        allDay: true,
        category: "FOCUS",
        startsAt: bounds.startsAt,
        endsAt: bounds.endsAt,
      },
      "Europe/Moscow",
    );

    assert.equal(back.startDate, "2026-01-15");
    assert.equal(back.endDate, "2026-01-16");
    assert.equal(back.startHour, 0);
    assert.equal(back.endHour, 0);
  });

  it("событие, которое кончается в местную полночь, не входит в следующий день", () => {
    const late = {
      allDay: false,
      startDate: "2026-01-14",
      startHour: 23,
      startMinute: 0,
      endDate: "2026-01-15",
      endHour: 0,
      endMinute: 0,
    };
    const early = {
      allDay: false,
      startDate: "2026-01-15",
      startHour: 0,
      startMinute: 15,
      endDate: "2026-01-15",
      endHour: 1,
      endMinute: 0,
    };

    assert.equal(overlapsLocalRange(late, "2026-01-15", "2026-01-15"), false);
    assert.equal(overlapsLocalRange(late, "2026-01-14", "2026-01-14"), true);
    assert.equal(overlapsLocalRange(early, "2026-01-15", "2026-01-15"), true);
  });
});
