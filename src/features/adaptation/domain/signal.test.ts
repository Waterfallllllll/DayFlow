import assert from "node:assert/strict";
import { describe, it } from "node:test";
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
    assert.equal(roundHalfAwayFromZero(1, 2), 1);
    assert.equal(roundHalfAwayFromZero(-1, 2), -1);
    assert.equal(roundHalfAwayFromZero(5, 2), 3);
  });
});

describe("applySignal", () => {
  it("даёт шаги примера от веса 1000", () => {
    assert.equal(step("OPEN", 1000).appliedDelta, 60);
    assert.equal(step("READ", 1000).appliedDelta, 48);
    assert.equal(step("SAVE", 1000).appliedDelta, 180);
    assert.equal(step("UNSAVE", 1000).appliedDelta, -180);
    assert.equal(step("HIDE", 1000).appliedDelta, -240);
    assert.equal(step("UNHIDE", 1000).appliedDelta, 240);
    assert.equal(step("SAVE", 1000).newWeight, 1180);
    assert.equal(step("HIDE", 1000).newWeight, 760);
  });

  it("сохранение и отмена возвращают вес, если лимит не мешает", () => {
    const saved = step("SAVE", 1000);
    const undone = step("UNSAVE", saved.newWeight);
    assert.equal(undone.newWeight, 1000);

    const hidden = step("HIDE", 1000);
    const restored = step("UNHIDE", hidden.newWeight);
    assert.equal(restored.newWeight, 1000);
  });

  it("зажимает гипотетический шаг 1000 пределом 250", () => {
    const change = applyWeightStep({
      magnitude: 1000,
      weight: 1000,
      spentToday: 0,
      reason: "Проверка предела шага.",
    });
    assert.equal(change.clip, "STEP");
    assert.equal(change.appliedDelta, 250);
    assert.equal(change.newWeight, 1250);
  });

  it("четвёртое скрытие берёт остаток суток, пятое объясняет нулевой шаг", () => {
    const fourth = step("HIDE", 1000, 720);
    assert.equal(fourth.appliedDelta, -80);
    assert.equal(fourth.clip, "DAILY_CAP");
    assert.match(fourth.reason, new RegExp(CLIP_DAILY_REDUCED));

    const fifth = step("HIDE", fourth.newWeight, 800);
    assert.equal(fifth.appliedDelta, 0);
    assert.equal(fifth.clip, "DAILY_CAP");
    assert.match(fifth.reason, new RegExp(CLIP_DAILY_STOPPED));
  });

  it("упирается в границы диапазона", () => {
    const ceiling = step("SAVE", 2400);
    assert.equal(ceiling.newWeight, 2500);
    assert.equal(ceiling.appliedDelta, 100);
    assert.equal(ceiling.clip, "WEIGHT_BOUND");
    assert.match(ceiling.reason, new RegExp(CLIP_WEIGHT_BOUND));

    const floor = step("HIDE", 200);
    assert.equal(floor.newWeight, 200);
    assert.equal(floor.appliedDelta, 0);
    assert.equal(floor.clip, "WEIGHT_BOUND");
  });

  it("при лимите и границе сразу называет границу", () => {
    const change = step("SAVE", 2480, 750);
    assert.equal(change.appliedDelta, 20);
    assert.equal(change.newWeight, 2500);
    assert.equal(change.clip, "WEIGHT_BOUND");
  });
});

describe("MANUAL и RESET", () => {
  it("игнорируют суточный лимит и ставят точное значение", () => {
    const manual = applyManualWeight(1000, 1450);
    assert.equal(manual.newWeight, 1450);
    assert.equal(manual.appliedDelta, 450);
    assert.equal(manual.clip, "NONE");
    assert.equal(manual.reason, REASON_MANUAL);

    const reset = applyResetWeight(1450);
    assert.equal(reset.newWeight, WEIGHT_INITIAL);
    assert.equal(reset.appliedDelta, WEIGHT_INITIAL - 1450);
    assert.equal(reset.clip, "NONE");
    assert.equal(reset.reason, REASON_RESET);
  });

  it("округляет ручной вес к шагу 50", () => {
    assert.equal(applyManualWeight(1000, 1124).newWeight, 1100);
    assert.equal(applyManualWeight(1000, 1125).newWeight, 1150);
  });
});
