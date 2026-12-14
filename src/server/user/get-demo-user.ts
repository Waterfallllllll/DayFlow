import "server-only";

import { cache } from "react";
import { prisma } from "@/server/db";

function demoEmail(): string {
  const email = process.env.DEMO_USER_EMAIL?.trim();
  return email ? email : "demo@dayflow.local";
}

export const getDemoUser = cache(async () => {
  const user = await prisma.user.findUnique({
    where: { email: demoEmail() },
  });

  if (!user) {
    throw new Error("Демонстрационный пользователь не найден.");
  }

  return user;
});
