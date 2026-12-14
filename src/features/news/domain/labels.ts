import type { NewsCategory } from "@/features/news/types";

export const NEWS_CATEGORY_LABEL: Record<NewsCategory, string> = {
  technology: "Технологии",
  science: "Наука",
  business: "Бизнес",
  culture: "Культура",
  sports: "Спорт",
  world: "Мир",
  health: "Здоровье",
};

/** Подпись веса из миллидолей: 1000 → «1,00», 1180 → «1,18». */
export function formatMilliweight(value: number): string {
  const negative = value < 0;
  const absolute = Math.abs(Math.trunc(value));
  const units = Math.trunc(absolute / 1000);
  const hundredths = Math.trunc((absolute % 1000) / 10);
  const text = `${units},${String(hundredths).padStart(2, "0")}`;

  return negative ? `-${text}` : text;
}

export const INITIAL_WEIGHT_LABEL = formatMilliweight(1000);
