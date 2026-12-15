import {
  DAILY_ABS_CAP,
  LEARNING_RATE_DENOMINATOR,
  LEARNING_RATE_NUMERATOR,
  STEP_CLAMP,
  WEIGHT_INITIAL,
  WEIGHT_MAX,
  WEIGHT_MIN,
} from "@/features/adaptation/domain/constants";
import {
  CLIP_DAILY_REDUCED,
  CLIP_DAILY_STOPPED,
  CLIP_WEIGHT_BOUND,
  REASON_HIDE,
  REASON_MANUAL,
  REASON_READ,
  REASON_RESET,
  REASON_SAVE,
  REASON_UNHIDE,
  REASON_UNSAVE,
  openReason,
} from "@/features/adaptation/domain/reasons";
import { snapWeight } from "@/features/adaptation/domain/weight";

export const ARTICLE_SIGNALS = ["OPEN", "READ", "SAVE", "UNSAVE", "HIDE", "UNHIDE"] as const;

export type ArticleSignal = (typeof ARTICLE_SIGNALS)[number];

export type WeightClip = "NONE" | "STEP" | "DAILY_CAP" | "WEIGHT_BOUND";

export type AppliedSignal = {
  oldWeight: number;
  newWeight: number;
  appliedDelta: number;
  clip: WeightClip;
  reason: string;
};

const SIGNAL_MAGNITUDE: Record<ArticleSignal, number> = {
  OPEN: 100,
  READ: 80,
  SAVE: 300,
  UNSAVE: -300,
  HIDE: -400,
  UNHIDE: 400,
};

const SIGNAL_REASON: Record<Exclude<ArticleSignal, "OPEN">, string> = {
  READ: REASON_READ,
  SAVE: REASON_SAVE,
  UNSAVE: REASON_UNSAVE,
  HIDE: REASON_HIDE,
  UNHIDE: REASON_UNHIDE,
};

/** Половина уходит от нуля: 1/2 → 1, −1/2 → −1. */
export function roundHalfAwayFromZero(numerator: number, denominator: number): number {
  const sign = numerator < 0 ? -1 : 1;
  const absolute = Math.abs(numerator);
  const quotient = Math.floor(absolute / denominator);
  const remainder = absolute % denominator;
  const rounded = 2 * remainder >= denominator ? quotient + 1 : quotient;
  return sign * rounded;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function direction(value: number): number {
  if (value < 0) return -1;
  if (value > 0) return 1;
  return 0;
}

function withClip(base: string, clip: WeightClip, applied: number): string {
  if (clip === "WEIGHT_BOUND") return `${base} ${CLIP_WEIGHT_BOUND}`;
  if (clip === "DAILY_CAP" && applied === 0) return `${base} ${CLIP_DAILY_STOPPED}`;
  if (clip === "DAILY_CAP") return `${base} ${CLIP_DAILY_REDUCED}`;
  return base;
}

/** Числовой шаг. `magnitude` — величина до скорости 3/5, со знаком. */
export function applyWeightStep(input: {
  magnitude: number;
  weight: number;
  spentToday: number;
  reason: string;
}): AppliedSignal {
  const raw = roundHalfAwayFromZero(
    input.magnitude * LEARNING_RATE_NUMERATOR,
    LEARNING_RATE_DENOMINATOR,
  );
  const stepped = clamp(raw, -STEP_CLAMP, STEP_CLAMP);
  const budget = Math.max(0, DAILY_ABS_CAP - Math.max(0, input.spentToday));
  const capped = direction(stepped) * Math.min(Math.abs(stepped), budget);
  const next = clamp(input.weight + capped, WEIGHT_MIN, WEIGHT_MAX);
  const applied = next - input.weight;

  let clip: WeightClip = "NONE";
  if (Math.abs(raw) > STEP_CLAMP) clip = "STEP";
  if (Math.abs(capped) < Math.abs(stepped)) clip = "DAILY_CAP";
  if (next !== input.weight + capped && Math.abs(applied) < Math.abs(capped)) {
    clip = "WEIGHT_BOUND";
  }

  return {
    oldWeight: input.weight,
    newWeight: next,
    appliedDelta: applied,
    clip,
    reason: withClip(input.reason, clip, applied),
  };
}

/** Шаг веса для жеста статьи. MANUAL и RESET сюда не входят. */
export function applySignal(input: {
  signal: ArticleSignal;
  weight: number;
  spentToday: number;
  categoryTitle: string;
}): AppliedSignal {
  const reason =
    input.signal === "OPEN" ? openReason(input.categoryTitle) : SIGNAL_REASON[input.signal];

  return applyWeightStep({
    magnitude: SIGNAL_MAGNITUDE[input.signal],
    weight: input.weight,
    spentToday: input.spentToday,
    reason,
  });
}

export function shouldExplainWeight(change: AppliedSignal): boolean {
  return change.appliedDelta !== 0 || change.clip !== "NONE";
}

/** Прямая установка ползунка. Скорость и суточный лимит не применяются. */
export function applyManualWeight(weight: number, nextRaw: number): AppliedSignal {
  const next = snapWeight(nextRaw);
  return {
    oldWeight: weight,
    newWeight: next,
    appliedDelta: next - weight,
    clip: "NONE",
    reason: REASON_MANUAL,
  };
}

/** Сброс к 1000. Скорость и суточный лимит не применяются. */
export function applyResetWeight(weight: number): AppliedSignal {
  return {
    oldWeight: weight,
    newWeight: WEIGHT_INITIAL,
    appliedDelta: WEIGHT_INITIAL - weight,
    clip: "NONE",
    reason: REASON_RESET,
  };
}
