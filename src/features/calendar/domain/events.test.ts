import { describe, expect, it } from "vitest";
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

    expect(bounds.startsAt.toISOString()).toBe("2026-01-14T21:00:00.000Z");
    expect(bounds.endsAt.toISOString()).toBe("2026-01-16T21:00:00.000Z");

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

    expect(back.startDate).toBe("2026-01-15");
    expect(back.endDate).toBe("2026-01-16");
    expect(back.startHour).toBe(0);
    expect(back.endHour).toBe(0);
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

    expect(overlapsLocalRange(late, "2026-01-15", "2026-01-15")).toBe(false);
    expect(overlapsLocalRange(late, "2026-01-14", "2026-01-14")).toBe(true);
    expect(overlapsLocalRange(early, "2026-01-15", "2026-01-15")).toBe(true);
  });
});
