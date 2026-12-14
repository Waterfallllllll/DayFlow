"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/layout/empty-state";
import { zoneScrollClassName } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/sonner";
import { DayProgress } from "@/features/habits/components/day-progress";
import {
  HabitDialog,
  habitSaveFailure,
} from "@/features/habits/components/habit-dialog";
import { useHabitMark } from "@/features/habits/components/use-habit-mark";
import { usePropState } from "@/features/habits/components/use-prop-state";
import { weekdayIndex } from "@/features/habits/domain/civil-date";
import { isWeekdayScheduled } from "@/features/habits/domain/schedule";
import { createHabit, toggleHabitCompletion } from "@/features/habits/server/actions";
import type { HabitDraft, HabitFormValues } from "@/features/habits/types";
import { habitView, toggleCompletedOn } from "@/features/habits/view";
import { cn } from "@/components/ui/cn";

const rowClassName =
  "border-b border-border transition-colors duration-state-change ease-state-change hover:bg-surface-hover active:bg-surface-active";

export function TodayHabitList({
  className,
  todayIso,
  habits,
  activeCount,
}: {
  className: string;
  todayIso: string;
  habits: HabitDraft[];
  activeCount: number;
}) {
  const [items, setItems] = usePropState(habits);
  const [count, setCount] = usePropState(activeCount);
  const [flashId, setFlashId] = useState<string | null>(null);
  const { pendingKey, run } = useHabitMark();

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  const completed = items.filter((habit) =>
    habit.completedOn.includes(todayIso),
  ).length;

  function toggle(id: string) {
    const snapshot = items;
    void run(
      id,
      () =>
        setItems((current) =>
          current.map((habit) =>
            habit.id === id
              ? {
                  ...habit,
                  completedOn: toggleCompletedOn(habit.completedOn, todayIso),
                }
              : habit,
          ),
        ),
      () => setItems(snapshot),
      () => toggleHabitCompletion({ habitId: id }),
    );
  }

  async function addHabit(values: HabitFormValues) {
    const result = await createHabit(values);
    if (!result.ok) return habitSaveFailure(result);
    setCount((current) => current + 1);
    if (isWeekdayScheduled(values.weekdays, weekdayIndex(todayIso))) {
      setItems((current) => [
        ...current,
        {
          id: result.data.id,
          ...values,
          archived: false,
          completedOn: [],
          position:
            current.reduce((max, habit) => Math.max(max, habit.position), 0) + 1,
        },
      ]);
      setFlashId(result.data.id);
    }
    toast("Привычка добавлена");
    return null;
  }

  let body;
  if (count === 0) {
    body = (
      <EmptyState
        message="На сегодня привычек нет."
        action={
          <HabitDialog
            mode="create"
            activeCount={0}
            onSave={addHabit}
            trigger={<Button variant="primary">Добавить привычку</Button>}
          />
        }
      />
    );
  } else if (items.length === 0) {
    body = (
      <EmptyState
        message="Сегодня по расписанию пусто."
        action={
          <Button variant="secondary" asChild>
            <Link href="/habits">Управлять привычками</Link>
          </Button>
        }
      />
    );
  } else {
    body = (
      <>
        <DayProgress completed={completed} scheduled={items.length} />
        <ul className="mt-4">
          {items.map((habit) => {
            const view = habitView(habit, todayIso);
            const state = view.completedToday ? "выполнено" : "не выполнено";
            return (
              <li key={habit.id} aria-busy={pendingKey === habit.id || undefined}>
                <div
                  className={cn(
                    rowClassName,
                    "flex items-center",
                    flashId === habit.id && "dayflow-row-flash",
                  )}
                >
                  <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 py-3">
                    <Checkbox
                      checked={view.completedToday}
                      aria-label={`${habit.title}, ${state}`}
                      onChange={() => toggle(habit.id)}
                    />
                    <span className="min-w-0 flex-1 truncate text-row-title" aria-hidden="true">
                      {habit.title}
                    </span>
                  </label>
                  <span className="shrink-0 text-data">
                    <span className="sr-only">Серия </span>
                    {view.streak}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="pt-4">
          <Button variant="secondary" asChild>
            <Link href="/habits">Управлять привычками</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <section aria-labelledby="today-heading" className={className}>
      <h2 id="today-heading" className="text-zone-title">
        Сегодня
      </h2>
      <div className={zoneScrollClassName}>{body}</div>
    </section>
  );
}
