import "server-only";

import { io } from "next/cache";
import { isTimeZoneId, type TimeZoneId } from "@/features/calendar/domain/time";
import { getDemoUser } from "@/server/user/get-demo-user";

export async function getViewer(): Promise<{
  id: string;
  displayName: string;
  timeZone: TimeZoneId;
}> {
  await io();
  const user = await getDemoUser();

  if (!isTimeZoneId(user.timezone)) {
    throw new Error("Часовой пояс пользователя не из списка настроек.");
  }

  return {
    id: user.id,
    displayName: user.displayName,
    timeZone: user.timezone,
  };
}
