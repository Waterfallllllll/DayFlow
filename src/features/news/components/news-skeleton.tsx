import { SkeletonRows } from "@/components/layout/skeleton-rows";

export function NewsSkeleton({ className }: { className: string }) {
  return (
    <section aria-labelledby="news-heading" className={className} role="status">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="news-heading" className="text-zone-title">
          Новости
        </h2>
        <div className="flex gap-2" aria-hidden="true">
          <div className="h-9 w-36 rounded-sm bg-surface-active" />
          <div className="h-9 w-32 rounded-sm bg-surface-active" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="h-7 w-24 rounded-sm bg-surface-active" />
        ))}
      </div>
      <p className="mt-2 text-meta text-muted">Фильтр не меняет предпочтения</p>
      <span className="sr-only">Загрузка новостей</span>
      <SkeletonRows count={5} />
    </section>
  );
}
