import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export function Agenda({ className }: { className: string }) {
  return (
    <section aria-labelledby="agenda-heading" className={className}>
      <h2 id="agenda-heading" className="text-zone-title">
        Ближайшее
      </h2>
      <EmptyState
        message="Ближайших событий нет."
        action={<Button variant="primary">Создать событие</Button>}
      />
      <Button variant="secondary" asChild className="mt-4 self-start">
        <Link href="/calendar">Открыть календарь</Link>
      </Button>
    </section>
  );
}
