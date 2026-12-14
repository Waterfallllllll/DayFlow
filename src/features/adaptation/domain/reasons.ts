export const REASON_READ = "Вы отметили материал прочитанным.";
export const REASON_SAVE = "Вы сохранили материал.";
export const REASON_UNSAVE = "Вы убрали материал из сохранённых.";
export const REASON_HIDE = "Вы скрыли материал.";
export const REASON_UNHIDE = "Вы вернули скрытый материал.";
export const REASON_MANUAL = "Вы изменили вес категории вручную.";
export const REASON_RESET = "Сброс персонализации к начальному весу.";

export const CLIP_DAILY_STOPPED = "Изменение веса остановлено суточным лимитом.";
export const CLIP_DAILY_REDUCED = "Шаг уменьшен суточным лимитом.";
export const CLIP_WEIGHT_BOUND = "Достигнут предел диапазона.";

export function openReason(categoryTitle: string): string {
  return `Вы открыли материал в категории «${categoryTitle}».`;
}
