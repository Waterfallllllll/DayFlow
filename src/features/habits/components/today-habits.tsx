import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";
import { zoneScrollClassName } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";

export function TodayHabits({
  className,
  availability = "none",
}: {
  className: string;
  availability?: "none" | "unscheduled";
}) {
  const unscheduled = availability === "unscheduled";

  return (
    <section aria-labelledby="today-heading" className={className}>
      <h2 id="today-heading" className="text-zone-title">
        Сегодня
      </h2>
      <div className={zoneScrollClassName}>
        <EmptyState
          message={
            unscheduled
              ? "Сегодня по расписанию пусто."
              : "На сегодня привычек нет."
          }
          action={
            unscheduled ? (
              <Button variant="secondary" asChild>
                <Link href="/habits">Управлять привычками</Link>
              </Button>
            ) : (
              <Button variant="primary">Добавить привычку</Button>
            )
          }
        />
      </div>
    </section>
  );
}
