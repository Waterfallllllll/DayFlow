export function HomeClock({
  greeting,
  dateLabel,
  isoDate,
  displayName,
}: {
  greeting: string;
  dateLabel: string;
  isoDate: string;
  displayName: string;
}) {
  return (
    <div className="mt-4 lg:contents">
      <p className="text-greeting lg:col-start-1 lg:row-start-2">
        {greeting}, {displayName}
      </p>
      <time
        dateTime={isoDate}
        className="mt-2 block text-data text-muted lg:col-start-2 lg:row-start-1 lg:mt-0 lg:justify-self-end"
      >
        {dateLabel}
      </time>
    </div>
  );
}

export function HomeClockFallback() {
  return (
    <div className="mt-4 lg:contents" aria-hidden>
      <div className="h-[34px] w-56 max-w-full rounded-sm bg-surface-active lg:col-start-1 lg:row-start-2" />
      <div className="mt-2 h-[18px] w-44 max-w-full rounded-sm bg-surface-active lg:col-start-2 lg:row-start-1 lg:mt-0 lg:justify-self-end" />
    </div>
  );
}
