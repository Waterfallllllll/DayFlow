"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/sonner";
import {
  HabitDialog,
  habitSaveFailure,
  type HabitSaveFailure,
} from "@/features/habits/components/habit-dialog";
import { usePropState } from "@/features/habits/components/use-prop-state";
import {
  archiveHabit,
  createHabit,
  deleteHabit,
  restoreHabit,
  updateHabit,
} from "@/features/habits/server/actions";
import {
  HABIT_COLOR_CLASS,
  type HabitDraft,
  type HabitFormValues,
} from "@/features/habits/types";
import { habitView } from "@/features/habits/view";
import { cn } from "@/components/ui/cn";

const rowClassName =
  "flex gap-3 border-b border-border py-3 transition-colors duration-state-change ease-state-change hover:bg-surface-hover";

export function HabitManager({
  todayIso,
  habits,
}: {
  todayIso: string;
  habits: HabitDraft[];
}) {
  const [items, setItems] = usePropState(habits);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  const active = items
    .filter((habit) => !habit.archived)
    .sort((a, b) => a.position - b.position);
  const archived = items
    .filter((habit) => habit.archived)
    .sort((a, b) => a.position - b.position);

  async function addHabit(values: HabitFormValues) {
    const result = await createHabit(values);
    if (!result.ok) return habitSaveFailure(result);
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
    toast("Привычка добавлена");
    return null;
  }

  async function saveHabit(id: string, values: HabitFormValues) {
    const result = await updateHabit({ id, ...values });
    if (!result.ok) return habitSaveFailure(result);
    setItems((current) =>
      current.map((habit) => (habit.id === id ? { ...habit, ...values } : habit)),
    );
    setFlashId(id);
    toast("Изменения сохранены");
    return null;
  }

  async function restore(id: string) {
    if (pendingId) return;
    setPendingId(id);
    const result = await restoreHabit({ id });
    setPendingId(null);
    if (!result.ok) {
      toast(result.error.message);
      return;
    }
    setItems((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, archived: false } : habit,
      ),
    );
    toast("Привычка снова в списке");
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-page-title">Привычки</h1>
        <HabitDialog
          mode="create"
          activeCount={active.length}
          onSave={addHabit}
          trigger={<Button variant="primary">Добавить привычку</Button>}
        />
      </div>
      <ul>
        {active.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            todayIso={todayIso}
            flash={flashId === habit.id}
            onSave={(values) => saveHabit(habit.id, values)}
            onArchive={() => {
              setItems((current) =>
                current.map((item) =>
                  item.id === habit.id ? { ...item, archived: true } : item,
                ),
              );
              toast("Привычка в архиве");
            }}
          />
        ))}
      </ul>
      {archived.length > 0 ? (
        <details className="mt-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-row-title marker:content-none [&::-webkit-details-marker]:hidden">
            Архив
          </summary>
          <ul className="mt-2">
            {archived.map((habit) => (
              <li key={habit.id} className={rowClassName}>
                <HabitDot colorClass={HABIT_COLOR_CLASS[habit.color]} />
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <Link
                    href={`/habits/${habit.id}`}
                    className="truncate text-row-title"
                  >
                    {habit.title}
                  </Link>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      pending={pendingId === habit.id}
                      onClick={() => void restore(habit.id)}
                    >
                      Вернуть
                    </Button>
                    <DeleteHabitDialog
                      habitId={habit.id}
                      title={habit.title}
                      onDelete={() => {
                        setItems((current) =>
                          current.filter((item) => item.id !== habit.id),
                        );
                        toast("Привычка удалена");
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

function HabitDot({ colorClass }: { colorClass: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("mt-1.5 size-2 shrink-0 rounded-full", colorClass)}
    />
  );
}

function HabitRow({
  habit,
  todayIso,
  flash,
  onSave,
  onArchive,
}: {
  habit: HabitDraft;
  todayIso: string;
  flash: boolean;
  onSave: (values: HabitFormValues) => Promise<HabitSaveFailure | null>;
  onArchive: () => void;
}) {
  const view = habitView(habit, todayIso);

  return (
    <li className={cn(rowClassName, flash && "dayflow-row-flash")}>
      <HabitDot colorClass={HABIT_COLOR_CLASS[habit.color]} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <Link href={`/habits/${habit.id}`} className="truncate text-row-title">
            {habit.title}
          </Link>
          <span className="text-data">
            <span className="sr-only">Серия </span>
            {view.streak}
          </span>
        </div>
        <p className="text-meta text-muted">{view.weekLabel}</p>
        <p className="text-meta text-muted">{view.monthLabel}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <HabitDialog
            mode="edit"
            activeCount={0}
            initial={{
              title: habit.title,
              note: habit.note,
              color: habit.color,
              schedule: habit.schedule,
              weekdays: habit.weekdays,
            }}
            onSave={onSave}
            trigger={<Button variant="secondary">Изменить</Button>}
          />
          <ConfirmDialog
            title="Архивировать?"
            description="История сохранится."
            confirmLabel="Архивировать"
            perform={async () => (await archiveHabit({ id: habit.id })).ok}
            onConfirm={onArchive}
            trigger={<Button variant="secondary">Архивировать</Button>}
          />
        </div>
      </div>
    </li>
  );
}

function DeleteHabitDialog({
  habitId,
  title,
  onDelete,
}: {
  habitId: string;
  title: string;
  onDelete: () => void;
}) {
  return (
    <ConfirmDialog
      title="Удалить навсегда?"
      description={`История отметок привычки «${title}» пропадёт.`}
      confirmLabel="Удалить навсегда"
      perform={async () => (await deleteHabit({ id: habitId })).ok}
      onConfirm={onDelete}
      trigger={<Button variant="danger">Удалить навсегда</Button>}
    />
  );
}
