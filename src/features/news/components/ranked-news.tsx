import { NewsFeedPanel } from "@/features/news/components/news-feed-panel";
import type { TimeZoneId } from "@/features/calendar/domain/time";
import { getRankedFeed } from "@/features/news/server/queries";

export async function RankedNews({
  className,
  timeZone,
  nowIso,
}: {
  className: string;
  timeZone: TimeZoneId;
  nowIso: string;
}) {
  const feed = await getRankedFeed();

  return (
    <NewsFeedPanel
      className={className}
      timeZone={timeZone}
      nowIso={nowIso}
      items={feed.items}
      saved={feed.saved}
      weights={feed.weights}
    />
  );
}
