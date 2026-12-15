import { describe, expect, it } from "vitest";
import { eventFieldErrors, eventFieldsSchema } from "@/features/calendar/schema";
import type { EventFormValues } from "@/features/calendar/types";

const today = "2026-06-10";

function values(partial: Partial<EventFormValues> = {}): EventFormValues {
  return {
    title: "Созвон",
    description: "",
    allDay: false,
    category: "WORK",
    startDate: "2026-06-11",
    startHour: 10,
    startMinute: 0,
    endDate: "2026-06-11",
    endHour: 11,
    endMinute: 0,
    ...partial,
  };
}

describe("схема события", () => {
  it("пустое название остаётся у поля и не проходит разбор", () => {
    const parsed = eventFieldsSchema(today).safeParse(values({ title: "   " }));

    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(eventFieldErrors(parsed.error).title).toBe("Введите название.");
  });

  it("конец раньше начала не проходит разбор", () => {
    const parsed = eventFieldsSchema(today).safeParse(
      values({ endHour: 9, endMinute: 0 }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(eventFieldErrors(parsed.error).end).toBe("Конец должен быть позже начала.");
  });
});
