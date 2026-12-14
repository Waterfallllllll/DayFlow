import { SkeletonRows } from "@/components/layout/skeleton-rows";

export function NewsSkeleton({ className }: { className: string }) {
  return (
    <section aria-labelledby="news-heading" className={className} role="status">
      <h2 id="news-heading" className="text-zone-title">
        Новости
      </h2>
      <p className="mt-2 text-meta text-muted">Фильтр не меняет предпочтения</p>
      <span className="sr-only">Загрузка новостей</span>
      <SkeletonRows count={5} />
    </section>
  );
}
