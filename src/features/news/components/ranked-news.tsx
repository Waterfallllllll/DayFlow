import { zoneScrollClassName } from "@/components/layout/page-shell";

export function RankedNews({ className }: { className: string }) {
  return (
    <section aria-labelledby="news-heading" className={className}>
      <h2 id="news-heading" className="text-zone-title">
        Новости
      </h2>
      <p className="mt-2 text-meta text-muted">Фильтр не меняет предпочтения</p>
      <div className={zoneScrollClassName} />
    </section>
  );
}
