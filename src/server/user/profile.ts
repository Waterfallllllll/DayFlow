import "server-only";

import type { ProfileInput } from "@/server/user/schema";
import { actionOk, type ActionResult } from "@/server/result";
import { prisma } from "@/server/db";

export async function updateProfileRecord(
  userId: string,
  input: ProfileInput,
): Promise<ActionResult<ProfileInput>> {
  await prisma.user.update({
    where: { id: userId },
    data: {
      displayName: input.displayName,
      timezone: input.timezone,
    },
  });

  return actionOk(input);
}
