import { NewsFeedPanel } from "@/features/news/components/news-feed-panel";
import type { TimeZoneId } from "@/features/calendar/domain/time";

export function RankedNews({
  className,
  timeZone,
  nowIso,
}: {
  className: string;
  timeZone: TimeZoneId;
  nowIso: string;
}) {
  return <NewsFeedPanel className={className} timeZone={timeZone} nowIso={nowIso} />;
}
