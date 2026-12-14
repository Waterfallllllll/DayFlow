import {
  WEIGHT_INITIAL,
  WEIGHT_MAX,
  WEIGHT_MIN,
  WEIGHT_STEP,
} from "@/features/adaptation/domain/constants";

/** Подпись веса из миллидолей, два знака: 1000 → «1,00», 1048 → «1,05». */
export function formatMilliweight(value: number): string {
  const negative = value < 0;
  const hundredths = Math.round(Math.abs(Math.trunc(value)) / 10);
  const units = Math.trunc(hundredths / 100);
  const fraction = hundredths % 100;
  const text = `${units},${String(fraction).padStart(2, "0")}`;

  return negative ? `-${text}` : text;
}

export function snapWeight(value: number): number {
  const snapped = Math.round(value / WEIGHT_STEP) * WEIGHT_STEP;
  return Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, snapped));
}

/** Доля положения на полосе 0,20–2,50. Единица — начальный вес. */
export function weightRatio(weight: number): number {
  return (snapWeight(weight) - WEIGHT_MIN) / (WEIGHT_MAX - WEIGHT_MIN);
}

export const BASELINE_RATIO = (WEIGHT_INITIAL - WEIGHT_MIN) / (WEIGHT_MAX - WEIGHT_MIN);

export function weightChangeLabel(oldWeight: number, newWeight: number): string {
  return `${formatMilliweight(oldWeight)} → ${formatMilliweight(newWeight)}`;
}

export function weightToast(
  title: string,
  oldWeight: number,
  newWeight: number,
  reason: string,
): string {
  return `${title}: ${weightChangeLabel(oldWeight, newWeight)}. ${reason}`;
}
