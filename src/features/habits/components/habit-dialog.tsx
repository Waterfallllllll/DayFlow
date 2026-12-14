"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button, buttonClassName } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DAILY_MASK } from "@/features/habits/domain/schedule";
import {
  HABIT_COLORS,
  HABIT_COLOR_CLASS,
  HABIT_COLOR_LABEL,
  WEEKDAY_OPTIONS,
  type HabitColor,
  type HabitFormValues,
  type HabitScheduleKind,
} from "@/features/habits/types";
import { cn } from "@/components/ui/cn";

const choiceClassName =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-border px-3 text-body has-[:checked]:border-primary has-[:checked]:bg-surface-active";

const blankForm: HabitFormValues = {
  title: "",
  note: "",
  color: "MOSS",
  schedule: "DAILY",
  weekdays: DAILY_MASK,
};

type HabitFormErrors = {
  title?: string;
  note?: string;
  weekdays?: string;
};

function validateHabitForm(
  values: HabitFormValues,
  mode: "create" | "edit",
  activeCount: number,
): HabitFormErrors {
  const errors: HabitFormErrors = {};
  const title = values.title.trim();
  const note = values.note.trim();

  if (mode === "create" && activeCount >= 12) {
    errors.title = "Активных привычек не больше двенадцати.";
  } else if (title.length === 0) {
    errors.title = "Введите название.";
  } else if (title.length > 80) {
    errors.title = "Название не длиннее 80 символов.";
  }

  if (note.length > 240) {
    errors.note = "Заметка не длиннее 240 символов.";
  }

  if (values.schedule === "WEEKDAYS" && values.weekdays === 0) {
    errors.weekdays = "Выберите хотя бы один день.";
  }

  return errors;
}

export function HabitDialog({
  mode,
  initial,
  activeCount,
  trigger,
  onSave,
}: {
  mode: "create" | "edit";
  initial?: HabitFormValues;
  activeCount: number;
  trigger: ReactNode;
  onSave: (values: HabitFormValues) => void;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<HabitFormValues>(initial ?? blankForm);
  const [errors, setErrors] = useState<HabitFormErrors>({});
  const titleRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const weekdayRef = useRef<HTMLFieldSetElement>(null);
  const formId = useId();
  const creating = mode === "create";

  function openChange(next: boolean) {
    if (next) {
      setValues(initial ?? blankForm);
      setErrors({});
    }
    setOpen(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateHabitForm(values, mode, activeCount);
    setErrors(nextErrors);

    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.note) {
      noteRef.current?.focus();
      return;
    }
    if (nextErrors.weekdays) {
      weekdayRef.current?.focus();
      return;
    }

    onSave({
      title: values.title.trim(),
      note: values.note.trim(),
      color: values.color,
      schedule: values.schedule,
      weekdays: values.schedule === "DAILY" ? DAILY_MASK : values.weekdays,
    });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent hideClose>
        <DialogTitle>
          {creating ? "Добавить привычку" : "Изменить привычку"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Название, заметка, цвет и расписание.
        </DialogDescription>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <Field label="Название" error={errors.title}>
            <Input
              ref={titleRef}
              name="title"
              value={values.title}
              maxLength={80}
              autoComplete="off"
              autoFocus
              onChange={(event) => {
                const title = event.target.value;
                setValues((current) => ({ ...current, title }));
                setErrors((current) => ({ ...current, title: undefined }));
              }}
            />
          </Field>
          <Field label="Заметка" error={errors.note}>
            <Textarea
              ref={noteRef}
              name="note"
              value={values.note}
              maxLength={240}
              onChange={(event) => {
                const note = event.target.value;
                setValues((current) => ({ ...current, note }));
                setErrors((current) => ({ ...current, note: undefined }));
              }}
            />
          </Field>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-meta text-on-surface">Цвет</legend>
            <div className="flex flex-wrap gap-2">
              {HABIT_COLORS.map((color) => (
                <ColorChoice
                  key={color}
                  formId={formId}
                  color={color}
                  checked={values.color === color}
                  onSelect={(next) =>
                    setValues((current) => ({ ...current, color: next }))
                  }
                />
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-meta text-on-surface">Расписание</legend>
            <ScheduleChoice
              formId={formId}
              value="DAILY"
              checked={values.schedule === "DAILY"}
              label="Каждый день"
              onSelect={(schedule) =>
                setValues((current) => ({ ...current, schedule }))
              }
            />
            <ScheduleChoice
              formId={formId}
              value="WEEKDAYS"
              checked={values.schedule === "WEEKDAYS"}
              label="По дням недели"
              onSelect={(schedule) =>
                setValues((current) => ({ ...current, schedule }))
              }
            />
          </fieldset>
          {values.schedule === "WEEKDAYS" ? (
            <fieldset
              ref={weekdayRef}
              tabIndex={-1}
              className="flex flex-col gap-2"
              aria-invalid={errors.weekdays ? true : undefined}
              aria-describedby={
                errors.weekdays ? `${formId}-weekdays-error` : undefined
              }
            >
              <legend className="text-meta text-on-surface">Дни недели</legend>
              <div className="flex flex-wrap gap-2">
                {WEEKDAY_OPTIONS.map((day) => {
                  const checked = (values.weekdays & (1 << day.bit)) !== 0;
                  return (
                    <label
                      key={day.bit}
                      className="flex min-h-11 cursor-pointer items-center gap-2"
                    >
                      <Checkbox
                        name="weekday"
                        value={day.long}
                        checked={checked}
                        aria-label={day.long}
                        onChange={() => {
                          setValues((current) => ({
                            ...current,
                            weekdays: current.weekdays ^ (1 << day.bit),
                          }));
                          setErrors((current) => ({
                            ...current,
                            weekdays: undefined,
                          }));
                        }}
                      />
                      <span aria-hidden="true">{day.short}</span>
                    </label>
                  );
                })}
              </div>
              {errors.weekdays ? (
                <p id={`${formId}-weekdays-error`} className="text-meta text-error">
                  {errors.weekdays}
                </p>
              ) : null}
            </fieldset>
          ) : null}
          <DialogFooter>
            <DialogClose className={buttonClassName("secondary")}>
              Закрыть
            </DialogClose>
            <Button type="submit" variant="primary">
              {creating ? "Добавить привычку" : "Сохранить изменения"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ColorChoice({
  formId,
  color,
  checked,
  onSelect,
}: {
  formId: string;
  color: HabitColor;
  checked: boolean;
  onSelect: (color: HabitColor) => void;
}) {
  return (
    <label className={choiceClassName}>
      <input
        type="radio"
        name={`${formId}-color`}
        value={color}
        checked={checked}
        className="size-4 accent-primary"
        onChange={() => onSelect(color)}
      />
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", HABIT_COLOR_CLASS[color])}
      />
      {HABIT_COLOR_LABEL[color]}
    </label>
  );
}

function ScheduleChoice({
  formId,
  value,
  checked,
  label,
  onSelect,
}: {
  formId: string;
  value: HabitScheduleKind;
  checked: boolean;
  label: string;
  onSelect: (schedule: HabitScheduleKind) => void;
}) {
  return (
    <label className={choiceClassName}>
      <input
        type="radio"
        name={`${formId}-schedule`}
        value={value}
        checked={checked}
        className="size-4 accent-primary"
        onChange={() => onSelect(value)}
      />
      {label}
    </label>
  );
}
