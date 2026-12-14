import { SkeletonRows } from "@/components/layout/skeleton-rows";

export function AgendaSkeleton({ className }: { className: string }) {
  return (
    <section aria-labelledby="agenda-heading" className={className} role="status">
      <h2 id="agenda-heading" className="text-zone-title">
        Ближайшее
      </h2>
      <span className="sr-only">Загрузка повестки</span>
      <SkeletonRows count={4} />
    </section>
  );
}
