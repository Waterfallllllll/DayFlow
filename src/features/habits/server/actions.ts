"use server";

import { refresh } from "next/cache";
import type { ZodError } from "zod";
import {
  createHabitRecord,
  archiveHabitRecord,
  deleteHabitRecord,
  restoreHabitRecord,
  toggleHabitRecord,
  updateHabitRecord,
} from "@/features/habits/server/habits";
import {
  habitFieldsSchema,
  habitIdSchema,
  toggleHabitSchema,
  zodFieldErrors,
} from "@/features/habits/schema";
import type { HabitToggleResult } from "@/features/habits/types";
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
    // Чтения привычек не кэшируются. refresh заново рисует текущий маршрут из базы.
    if (result.ok) refresh();
    return result;
  } catch (error) {
    console.error(error);
    return actionFail("UNEXPECTED", UNEXPECTED_MESSAGE);
  }
}

function fieldFailure(error: ZodError) {
  const fields = zodFieldErrors(error);
  const message =
    fields.title ??
    fields.note ??
    fields.weekdays ??
    fields.id ??
    fields.habitId ??
    fields.completedOn ??
    "Проверьте поля.";
  return actionFail("VALIDATION", message, fields);
}

export async function toggleHabitCompletion(
  input: unknown,
): Promise<ActionResult<HabitToggleResult>> {
  const parsed = toggleHabitSchema.safeParse(input);
  if (!parsed.success) return fieldFailure(parsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return toggleHabitRecord(user.id, user.timezone, parsed.data);
  });
}

export async function createHabit(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = habitFieldsSchema.safeParse(input);
  if (!parsed.success) return fieldFailure(parsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return createHabitRecord(user.id, parsed.data);
  });
}

export async function updateHabit(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const idParsed = habitIdSchema.safeParse(input);
  const fieldsParsed = habitFieldsSchema.safeParse(input);
  if (!idParsed.success) return fieldFailure(idParsed.error);
  if (!fieldsParsed.success) return fieldFailure(fieldsParsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return updateHabitRecord(user.id, idParsed.data.id, fieldsParsed.data);
  });
}

export async function archiveHabit(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = habitIdSchema.safeParse(input);
  if (!parsed.success) return fieldFailure(parsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return archiveHabitRecord(user.id, parsed.data.id);
  });
}

export async function restoreHabit(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = habitIdSchema.safeParse(input);
  if (!parsed.success) return fieldFailure(parsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return restoreHabitRecord(user.id, parsed.data.id);
  });
}

export async function deleteHabit(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = habitIdSchema.safeParse(input);
  if (!parsed.success) return fieldFailure(parsed.error);

  return perform(async () => {
    const user = await getDemoUser();
    return deleteHabitRecord(user.id, parsed.data.id);
  });
}
