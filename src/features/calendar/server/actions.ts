"use server";

import { refresh } from "next/cache";
import type { ZodError } from "zod";
import { formatIsoDate } from "@/features/calendar/domain/time";
import { eventFieldErrors, eventFieldsSchema, eventIdSchema } from "@/features/calendar/schema";
import {
  createEventRecord,
  deleteEventRecord,
  updateEventRecord,
} from "@/features/calendar/server/events";
import type { EventFormErrors } from "@/features/calendar/types";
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

function fieldFailure(error: ZodError) {
  const fields: EventFormErrors = eventFieldErrors(error);
  const message =
    fields.title ??
    fields.description ??
    fields.start ??
    fields.end ??
    fields.category ??
    "Проверьте поля.";
  return actionFail("VALIDATION", message, fields);
}

export async function createEvent(input: unknown): Promise<ActionResult<{ id: string }>> {
  return perform(async () => {
    const user = await getDemoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const parsed = eventFieldsSchema(today).safeParse(input);
    if (!parsed.success) return fieldFailure(parsed.error);
    return createEventRecord(user.id, user.timezone, parsed.data);
  });
}

export async function updateEvent(input: unknown): Promise<ActionResult<{ id: string }>> {
  return perform(async () => {
    const idParsed = eventIdSchema.safeParse(input);
    if (!idParsed.success) return actionFail("VALIDATION", "Некорректное событие.");

    const user = await getDemoUser();
    const today = formatIsoDate(new Date(), user.timezone);
    const parsed = eventFieldsSchema(today).safeParse(input);
    if (!parsed.success) return fieldFailure(parsed.error);
    return updateEventRecord(user.id, user.timezone, idParsed.data.id, parsed.data);
  });
}

export async function deleteEvent(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = eventIdSchema.safeParse(input);
  if (!parsed.success) return actionFail("VALIDATION", "Некорректное событие.");

  return perform(async () => {
    const user = await getDemoUser();
    return deleteEventRecord(user.id, parsed.data.id);
  });
}
