"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { HabitDialog } from "@/features/habits/components/habit-dialog";
import { habitView, previewHabits } from "@/features/habits/preview";
import {
  HABIT_COLOR_CLASS,
  type HabitDraft,
  type HabitFormValues,
} from "@/features/habits/types";
import { cn } from "@/components/ui/cn";

const rowClassName =
  "flex gap-3 border-b border-border py-3 transition-colors duration-state-change ease-state-change hover:bg-surface-hover";

export function HabitManager({ todayIso }: { todayIso: string }) {
  const [habits, setHabits] = useState<HabitDraft[]>(() => previewHabits(todayIso));
  const [flashId, setFlashId] = useState<string | null>(null);

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  const active = habits
    .filter((habit) => !habit.archived)
    .sort((a, b) => a.position - b.position);
  const archived = habits
    .filter((habit) => habit.archived)
    .sort((a, b) => a.position - b.position);

  function addHabit(values: HabitFormValues) {
    const id = crypto.randomUUID();
    setHabits((current) => [
      ...current,
      {
        id,
        ...values,
        archived: false,
        completedOn: [],
        position:
          current.reduce((max, habit) => Math.max(max, habit.position), 0) + 1,
      },
    ]);
    setFlashId(id);
    toast("Привычка добавлена");
  }

  function saveHabit(id: string, values: HabitFormValues) {
    setHabits((current) =>
      current.map((habit) => (habit.id === id ? { ...habit, ...values } : habit)),
    );
    setFlashId(id);
    toast("Изменения сохранены");
  }

  function archiveHabit(id: string) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, archived: true } : habit,
      ),
    );
    toast("Привычка в архиве");
  }

  function restoreHabit(id: string) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, archived: false } : habit,
      ),
    );
    toast("Привычка снова в списке");
  }

  function deleteHabit(id: string) {
    setHabits((current) => current.filter((habit) => habit.id !== id));
    toast("Привычка удалена");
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
            onArchive={() => archiveHabit(habit.id)}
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
                      onClick={() => restoreHabit(habit.id)}
                    >
                      Вернуть
                    </Button>
                    <DeleteHabitDialog
                      title={habit.title}
                      onDelete={() => deleteHabit(habit.id)}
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
  onSave: (values: HabitFormValues) => void;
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
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="secondary">Архивировать</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Архивировать?</AlertDialogTitle>
              <AlertDialogDescription>
                История сохранится.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction variant="danger" onClick={onArchive}>
                  Архивировать
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </li>
  );
}

function DeleteHabitDialog({
  title,
  onDelete,
}: {
  title: string;
  onDelete: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="danger">Удалить навсегда</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Удалить навсегда?</AlertDialogTitle>
        <AlertDialogDescription>
          История отметок привычки «{title}» пропадёт.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onDelete}>
            Удалить навсегда
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
