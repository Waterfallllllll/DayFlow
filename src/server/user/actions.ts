"use server";

import { refresh } from "next/cache";
import { updateProfileRecord } from "@/server/user/profile";
import { profileFieldErrors, profileSchema, type ProfileInput } from "@/server/user/schema";
import {
  actionFail,
  UNEXPECTED_MESSAGE,
  type ActionResult,
} from "@/server/result";
import { getDemoUser } from "@/server/user/get-demo-user";

export async function updateProfile(input: unknown): Promise<ActionResult<ProfileInput>> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const fields = profileFieldErrors(parsed.error);
    const message = fields.displayName ?? fields.timezone ?? "Проверьте поля.";
    return actionFail("VALIDATION", message, fields);
  }

  try {
    const user = await getDemoUser();
    const result = await updateProfileRecord(user.id, parsed.data);
    if (result.ok) refresh();
    return result;
  } catch (error) {
    console.error(error);
    return actionFail("UNEXPECTED", UNEXPECTED_MESSAGE);
  }
}
