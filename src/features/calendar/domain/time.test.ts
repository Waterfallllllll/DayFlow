import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hourInTimeZone, zonedWallTime } from "@/features/calendar/domain/time";

describe("стенное время", () => {
  it("10:00 в Europe/Moscow зимой становятся 07:00Z", () => {
    const instant = zonedWallTime("2026-01-15", 10, 0, "Europe/Moscow");
    const utc = new Date(instant.getTime());

    assert.equal(utc.toISOString(), "2026-01-15T07:00:00.000Z");
    assert.equal(hourInTimeZone(utc, "Europe/Moscow"), 10);
  });
});
