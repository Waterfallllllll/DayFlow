import type { ReactNode } from "react";
import type { TimeZoneId } from "@/features/calendar/domain/time";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/layout/page-header";

const zoneFrame = "flex min-w-0 flex-col lg:min-h-0 lg:p-4";

export const habitsZoneClassName = cn(
  zoneFrame,
  "lg:border-r lg:border-b lg:border-border lg:tall:overflow-hidden",
);

export const agendaZoneClassName = cn(
  zoneFrame,
  "lg:border-b lg:border-border lg:tall:overflow-y-auto lg:tall:overscroll-y-contain",
);

export const newsZoneClassName = cn(
  zoneFrame,
  "lg:col-span-2 lg:tall:overflow-hidden",
);

export const zoneScrollClassName =
  "lg:tall:min-h-0 lg:tall:flex-1 lg:tall:overflow-y-auto lg:tall:overscroll-y-contain lg:tall:p-1 lg:tall:[scrollbar-gutter:stable]";

export function PageShell({
  clock,
  displayName,
  timeZone,
  children,
}: {
  clock: ReactNode;
  displayName: string;
  timeZone: TimeZoneId;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col px-4 py-4 lg:px-6 lg:py-6 lg:tall:h-dvh lg:tall:overflow-clip lg:tall:contain-paint">
      <PageHeader clock={clock} displayName={displayName} timeZone={timeZone} />
      <div className="flex min-w-0 flex-col gap-8 lg:min-h-0 lg:flex-1 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(var(--spacing-agenda-min),0.9fr)] lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-0">
        {children}
      </div>
    </main>
  );
}
