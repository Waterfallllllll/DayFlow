import { describe, expect, it } from "vitest";
import { WEIGHT_INITIAL } from "./constants";
import {
  CLIP_DAILY_REDUCED,
  CLIP_DAILY_STOPPED,
  CLIP_WEIGHT_BOUND,
  REASON_MANUAL,
  REASON_RESET,
} from "./reasons";
import {
  applyManualWeight,
  applyResetWeight,
  applySignal,
  applyWeightStep,
  roundHalfAwayFromZero,
} from "./signal";

const title = "Технологии";

function step(
  signal: Parameters<typeof applySignal>[0]["signal"],
  weight: number,
  spentToday = 0,
) {
  return applySignal({ signal, weight, spentToday, categoryTitle: title });
}

describe("roundHalfAwayFromZero", () => {
  it("округляет половину от нуля в обе стороны", () => {
    expect(roundHalfAwayFromZero(1, 2)).toBe(1);
    expect(roundHalfAwayFromZero(-1, 2)).toBe(-1);
    expect(roundHalfAwayFromZero(5, 2)).toBe(3);
  });
});

describe("applySignal", () => {
  it("даёт шаги примера от веса 1000", () => {
    expect(step("OPEN", 1000).appliedDelta).toBe(60);
    expect(step("READ", 1000).appliedDelta).toBe(48);
    expect(step("SAVE", 1000).appliedDelta).toBe(180);
    expect(step("UNSAVE", 1000).appliedDelta).toBe(-180);
    expect(step("HIDE", 1000).appliedDelta).toBe(-240);
    expect(step("UNHIDE", 1000).appliedDelta).toBe(240);
    expect(step("SAVE", 1000).newWeight).toBe(1180);
    expect(step("HIDE", 1000).newWeight).toBe(760);
  });

  it("сохранение и отмена возвращают вес, если лимит не мешает", () => {
    const saved = step("SAVE", 1000);
    const undone = step("UNSAVE", saved.newWeight);
    expect(undone.newWeight).toBe(1000);

    const hidden = step("HIDE", 1000);
    const restored = step("UNHIDE", hidden.newWeight);
    expect(restored.newWeight).toBe(1000);
  });

  it("зажимает гипотетический шаг 1000 пределом 250", () => {
    const change = applyWeightStep({
      magnitude: 1000,
      weight: 1000,
      spentToday: 0,
      reason: "Проверка предела шага.",
    });
    expect(change.clip).toBe("STEP");
    expect(change.appliedDelta).toBe(250);
    expect(change.newWeight).toBe(1250);
  });

  it("четвёртое скрытие берёт остаток суток, пятое объясняет нулевой шаг", () => {
    const fourth = step("HIDE", 1000, 720);
    expect(fourth.appliedDelta).toBe(-80);
    expect(fourth.clip).toBe("DAILY_CAP");
    expect(fourth.reason).toMatch(new RegExp(CLIP_DAILY_REDUCED));

    const fifth = step("HIDE", fourth.newWeight, 800);
    expect(fifth.appliedDelta).toBe(0);
    expect(fifth.clip).toBe("DAILY_CAP");
    expect(fifth.reason).toMatch(new RegExp(CLIP_DAILY_STOPPED));
  });

  it("упирается в границы диапазона", () => {
    const ceiling = step("SAVE", 2400);
    expect(ceiling.newWeight).toBe(2500);
    expect(ceiling.appliedDelta).toBe(100);
    expect(ceiling.clip).toBe("WEIGHT_BOUND");
    expect(ceiling.reason).toMatch(new RegExp(CLIP_WEIGHT_BOUND));

    const floor = step("HIDE", 200);
    expect(floor.newWeight).toBe(200);
    expect(floor.appliedDelta).toBe(0);
    expect(floor.clip).toBe("WEIGHT_BOUND");
  });

  it("при лимите и границе сразу называет границу", () => {
    const change = step("SAVE", 2480, 750);
    expect(change.appliedDelta).toBe(20);
    expect(change.newWeight).toBe(2500);
    expect(change.clip).toBe("WEIGHT_BOUND");
  });
});

describe("MANUAL и RESET", () => {
  it("игнорируют суточный лимит и ставят точное значение", () => {
    const manual = applyManualWeight(1000, 1450);
    expect(manual.newWeight).toBe(1450);
    expect(manual.appliedDelta).toBe(450);
    expect(manual.clip).toBe("NONE");
    expect(manual.reason).toBe(REASON_MANUAL);

    const reset = applyResetWeight(1450);
    expect(reset.newWeight).toBe(WEIGHT_INITIAL);
    expect(reset.appliedDelta).toBe(WEIGHT_INITIAL - 1450);
    expect(reset.clip).toBe("NONE");
    expect(reset.reason).toBe(REASON_RESET);
  });

  it("округляет ручной вес к шагу 50", () => {
    expect(applyManualWeight(1000, 1124).newWeight).toBe(1100);
    expect(applyManualWeight(1000, 1125).newWeight).toBe(1150);
  });
});
