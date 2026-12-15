import "server-only";

import { localDayBounds } from "@/features/calendar/domain/time";
import type { PrismaTx } from "@/server/db";
import { prisma } from "@/server/db";

type Db = PrismaTx | typeof prisma;

/** Сумма |appliedDelta| журнала категории за текущие локальные сутки. */
export async function sumSpentToday(
  db: Db,
  input: {
    userId: string;
    categoryId: string;
    timeZone: string;
    now?: Date;
  },
): Promise<number> {
  const now = input.now ?? new Date();
  const { start, end } = localDayBounds(now, input.timeZone);

  const rows = await db.adaptationLog.findMany({
    where: {
      userId: input.userId,
      categoryId: input.categoryId,
      createdAt: { gte: start, lt: end },
    },
    select: { appliedDelta: true },
  });

  return rows.reduce((sum, row) => sum + Math.abs(row.appliedDelta), 0);
}
