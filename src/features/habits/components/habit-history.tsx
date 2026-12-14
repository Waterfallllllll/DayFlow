"use client";

import { useHabitMark } from "@/features/habits/components/use-habit-mark";
import { usePropState } from "@/features/habits/components/use-prop-state";
import { toggleHabitCompletion } from "@/features/habits/server/actions";
import { WEEKDAY_OPTIONS, type HabitCalendarDay, type HabitDraft } from "@/features/habits/types";
import { habitHistory, habitView, toggleCompletedOn } from "@/features/habits/view";
import { cn } from "@/components/ui/cn";

export function HabitHistory({
  habit,
  todayIso,
  days,
}: {
  habit: HabitDraft;
  todayIso: string;
  days: HabitCalendarDay[];
}) {
  const [current, setCurrent] = usePropState(habit);
  const { pendingKey, run } = useHabitMark();
  const view = habitView(current, todayIso);
  const cells = habitHistory(current, days, todayIso);
  const leading = cells[0]?.weekday ?? 0;

  function toggleDay(iso: string) {
    const snapshot = current;
    void run(
      iso,
      () =>
        setCurrent((previous) => ({
          ...previous,
          completedOn: toggleCompletedOn(previous.completedOn, iso),
        })),
      () => setCurrent(snapshot),
      () => toggleHabitCompletion({ habitId: current.id, completedOn: iso }),
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <h1 className="text-page-title">{current.title}</h1>
      <p className="text-data">Серия {view.streak}</p>
      <p className="text-meta text-muted">Серия считается по текущему расписанию.</p>
      <p className="text-meta text-muted">{view.weekLabel}</p>
      <p className="text-meta text-muted">{view.monthLabel}</p>
      <h2 className="sr-only">Последние 30 дней</h2>
      <div className="grid w-full max-w-md grid-cols-7 gap-1">
        {WEEKDAY_OPTIONS.map((day) => (
          <span key={day.bit} className="text-center text-caption text-muted" aria-hidden="true">
            {day.short}
          </span>
        ))}
        {Array.from({ length: leading }, (_, index) => (
          <span key={`empty-${index}`} aria-hidden="true" />
        ))}
        {cells.map((cell) =>
          cell.scheduled ? (
            <button
              key={cell.iso}
              type="button"
              aria-pressed={cell.completed}
              aria-busy={pendingKey === cell.iso || undefined}
              aria-current={cell.isToday ? "date" : undefined}
              aria-label={`${cell.label}, ${cell.completed ? "выполнено" : "не выполнено"}`}
              onClick={() => toggleDay(cell.iso)}
              className={cn(
                "grid h-11 place-content-center rounded-sm text-data transition-colors duration-state-change ease-state-change",
                cell.completed
                  ? "bg-primary text-on-primary"
                  : "border border-border hover:bg-surface-hover active:bg-surface-active",
                cell.isToday && !cell.completed && "text-primary",
              )}
            >
              {cell.dayNumber}
            </button>
          ) : (
            <span
              key={cell.iso}
              className="grid h-11 place-content-center text-data text-muted"
            >
              <span aria-hidden="true">{cell.dayNumber}</span>
              <span className="sr-only">{cell.label}, не по расписанию</span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}
