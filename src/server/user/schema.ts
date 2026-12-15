import { z } from "zod";
import { TIME_ZONES, type TimeZoneId } from "@/features/calendar/domain/time";

const zoneIds = TIME_ZONES.map((zone) => zone.id) as [TimeZoneId, ...TimeZoneId[]];

export const profileSchema = z.object({
  displayName: z
    .string({ error: "Введите имя." })
    .trim()
    .min(1, { error: "Введите имя." })
    .max(40, { error: "Имя не длиннее 40 символов." }),
  timezone: z.enum(zoneIds, { error: "Выберите часовой пояс." }),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export function profileFieldErrors(error: z.ZodError): {
  displayName?: string;
  timezone?: string;
} {
  const fields: { displayName?: string; timezone?: string } = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if ((key === "displayName" || key === "timezone") && fields[key] === undefined) {
      fields[key] = issue.message;
    }
  }

  return fields;
}
