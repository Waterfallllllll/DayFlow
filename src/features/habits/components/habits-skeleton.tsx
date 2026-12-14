import { SkeletonRows } from "@/components/layout/skeleton-rows";

export function HabitsSkeleton({ className }: { className: string }) {
  return (
    <section aria-labelledby="today-heading" className={className} role="status">
      <h2 id="today-heading" className="text-zone-title">
        Сегодня
      </h2>
      <span className="sr-only">Загрузка привычек</span>
      <SkeletonRows count={3} />
    </section>
  );
}
