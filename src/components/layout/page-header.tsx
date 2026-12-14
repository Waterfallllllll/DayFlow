import type { ReactNode } from "react";
import Link from "next/link";
import type { TimeZoneId } from "@/features/calendar/domain/time";
import { Button } from "@/components/ui/button";
import { SettingsDialog } from "@/components/layout/settings-dialog";

export function PageHeader({
  clock,
  displayName,
  timeZone,
}: {
  clock: ReactNode;
  displayName: string;
  timeZone: TimeZoneId;
}) {
  return (
    <header className="mb-8 min-w-0 lg:mb-0 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-4 lg:gap-y-4 lg:border-b lg:border-border lg:px-4 lg:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 lg:contents">
        <h1 className="text-page-title lg:col-start-1 lg:row-start-1">
          DayFlow
        </h1>
        <div className="flex flex-wrap justify-end gap-2 lg:col-start-2 lg:row-start-2 lg:justify-self-end">
          <Button variant="secondary" asChild>
            <Link href="/adaptation">Персонализация</Link>
          </Button>
          <SettingsDialog displayName={displayName} timeZone={timeZone} />
        </div>
      </div>
      {clock}
    </header>
  );
}
