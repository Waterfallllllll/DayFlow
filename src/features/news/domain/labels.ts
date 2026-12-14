import { formatMilliweight } from "@/features/adaptation/domain/weight";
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

export { formatMilliweight };

export const INITIAL_WEIGHT_LABEL = formatMilliweight(1000);
