"use server";

import { refresh } from "next/cache";
import { setCategoryWeightSchema } from "@/features/adaptation/schema";
import {
  resetAdaptationRecord,
  setCategoryWeightRecord,
} from "@/features/adaptation/server/preferences";
import type { WeightChangeResult } from "@/features/adaptation/types";
import {
  actionFail,
  UNEXPECTED_MESSAGE,
  type ActionResult,
} from "@/server/result";
import { getDemoUser } from "@/server/user/get-demo-user";

async function perform<T>(
  work: () => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    const result = await work();
    if (result.ok) refresh();
    return result;
  } catch (error) {
    console.error(error);
    return actionFail("UNEXPECTED", UNEXPECTED_MESSAGE);
  }
}

export async function setCategoryWeight(
  input: unknown,
): Promise<ActionResult<WeightChangeResult>> {
  const parsed = setCategoryWeightSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("VALIDATION", "Некорректный вес категории.");
  }

  return perform(async () => {
    const user = await getDemoUser();
    return setCategoryWeightRecord(
      user.id,
      parsed.data.categoryId,
      parsed.data.weight,
    );
  });
}

export async function resetAdaptation(): Promise<
  ActionResult<{ resetCount: number }>
> {
  return perform(async () => {
    const user = await getDemoUser();
    return resetAdaptationRecord(user.id);
  });
}
