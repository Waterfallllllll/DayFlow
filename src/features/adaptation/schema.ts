import { z } from "zod";
import {
  WEIGHT_MAX,
  WEIGHT_MIN,
  WEIGHT_STEP,
} from "@/features/adaptation/domain/constants";
import { NEWS_CATEGORY_KEYS } from "@/features/news/types";

const WEIGHT_RANGE = `Вес от ${WEIGHT_MIN} до ${WEIGHT_MAX} с шагом ${WEIGHT_STEP}.`;

export const setCategoryWeightSchema = z.object({
  categoryId: z.enum(NEWS_CATEGORY_KEYS, {
    error: "Некорректная категория.",
  }),
  weight: z
    .number({ error: WEIGHT_RANGE })
    .int({ error: WEIGHT_RANGE })
    .min(WEIGHT_MIN, { error: WEIGHT_RANGE })
    .max(WEIGHT_MAX, { error: WEIGHT_RANGE })
    .refine((value) => value % WEIGHT_STEP === 0, { error: WEIGHT_RANGE }),
});

export type SetCategoryWeightInput = z.infer<typeof setCategoryWeightSchema>;
