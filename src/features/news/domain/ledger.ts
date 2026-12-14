import { WEIGHT_INITIAL } from "@/features/adaptation/domain/constants";
import {
  applySignal,
  type AppliedSignal,
  type ArticleSignal,
} from "@/features/adaptation/domain/signal";
import { NEWS_CATEGORY_LABEL } from "@/features/news/domain/labels";
import type { NewsCategory } from "@/features/news/types";

export type CategoryWeight = {
  weight: number;
  spent: number;
};

export type WeightLedger = Record<NewsCategory, CategoryWeight>;

export function initialWeightLedger(): WeightLedger {
  return {
    technology: { weight: WEIGHT_INITIAL, spent: 0 },
    science: { weight: WEIGHT_INITIAL, spent: 0 },
    business: { weight: WEIGHT_INITIAL, spent: 0 },
    culture: { weight: WEIGHT_INITIAL, spent: 0 },
    sports: { weight: WEIGHT_INITIAL, spent: 0 },
    world: { weight: WEIGHT_INITIAL, spent: 0 },
    health: { weight: WEIGHT_INITIAL, spent: 0 },
  };
}

export function applyCategorySignal(
  ledger: WeightLedger,
  category: NewsCategory,
  signal: ArticleSignal,
): { ledger: WeightLedger; change: AppliedSignal } {
  const current = ledger[category];
  const change = applySignal({
    signal,
    weight: current.weight,
    spentToday: current.spent,
    categoryTitle: NEWS_CATEGORY_LABEL[category],
  });

  return {
    change,
    ledger: {
      ...ledger,
      [category]: {
        weight: change.newWeight,
        spent: current.spent + Math.abs(change.appliedDelta),
      },
    },
  };
}
