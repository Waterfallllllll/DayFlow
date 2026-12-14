"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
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
import { Button, buttonClassName } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/components/ui/cn";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { daysInMonth, joinIso, splitIso } from "@/features/calendar/domain/dates";
import {
  validateEventForm,
  type EventFormErrors,
} from "@/features/calendar/domain/events";
import { formatClock } from "@/features/calendar/domain/time";
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_CLASS,
  EVENT_CATEGORY_LABEL,
  MINUTE_STEPS,
  MONTH_LABELS,
  type EventCategory,
  type EventFormValues,
} from "@/features/calendar/types";

const choiceClassName =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-border px-3 text-body has-[:checked]:border-primary has-[:checked]:bg-surface-active";

export type EventDialogSession = {
  key: string;
  mode: "create" | "edit";
  eventId?: string;
  initial: EventFormValues;
};

function yearChoices(todayIso: string, ...dates: string[]): number[] {
  const base = Number(todayIso.slice(0, 4));
  const years = new Set<number>();

  for (let year = base - 2; year <= base + 2; year += 1) {
    years.add(year);
  }

  for (const iso of dates) {
    years.add(Number(iso.slice(0, 4)));
  }

  return [...years].sort((left, right) => left - right);
}

export function EventDialog({
  open,
  onOpenChange,
  session,
  todayIso,
  onSave,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: EventDialogSession | null;
  todayIso: string;
  onSave: (values: EventFormValues) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {session ? (
        <EventForm
          key={session.key}
          mode={session.mode}
          eventId={session.eventId}
          initial={session.initial}
          todayIso={todayIso}
          onSave={onSave}
          onDelete={onDelete}
        />
      ) : null}
    </Dialog>
  );
}

function EventForm({
  mode,
  eventId,
  initial,
  todayIso,
  onSave,
  onDelete,
}: {
  mode: "create" | "edit";
  eventId?: string;
  initial: EventFormValues;
  todayIso: string;
  onSave: (values: EventFormValues) => void;
  onDelete: (id: string) => void;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const startRef = useRef<HTMLSelectElement>(null);
  const endRef = useRef<HTMLSelectElement>(null);
  const formId = useId();
  const editing = mode === "edit";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateEventForm(values, todayIso);
    setErrors(nextErrors);

    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.description) {
      descriptionRef.current?.focus();
      return;
    }
    if (nextErrors.start) {
      startRef.current?.focus();
      return;
    }
    if (nextErrors.end || nextErrors.category) {
      endRef.current?.focus();
      return;
    }

    onSave(values);
  }

  function patch(partial: Partial<EventFormValues>) {
    setValues((current) => ({ ...current, ...partial }));
    setErrors((current) => ({
      ...current,
      start: undefined,
      end: undefined,
    }));
  }

  function setDate(
    which: "start" | "end",
    partial: { year?: number; month?: number; day?: number },
  ) {
    const currentIso = which === "start" ? values.startDate : values.endDate;
    const parts = { ...splitIso(currentIso), ...partial };
    const iso = joinIso(parts.year, parts.month, parts.day);
    patch(which === "start" ? { startDate: iso } : { endDate: iso });
  }

  return (
    <DialogContent hideClose>
      <DialogTitle>{editing ? "Изменить событие" : "Новое событие"}</DialogTitle>
      <DialogDescription className="sr-only">
        Название, время, категория и описание.
      </DialogDescription>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <Field label="Название" error={errors.title}>
          <Input
            ref={titleRef}
            name="title"
            value={values.title}
            maxLength={120}
            autoComplete="off"
            autoFocus
            onChange={(event) => {
              const title = event.target.value;
              setValues((current) => ({ ...current, title }));
              setErrors((current) => ({ ...current, title: undefined }));
            }}
          />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-body">
          <Checkbox
            checked={values.allDay}
            onChange={(event) => patch({ allDay: event.target.checked })}
          />
          Весь день
        </label>
        <DateTimeField
          legend="Начало"
          iso={values.startDate}
          hour={values.startHour}
          minute={values.startMinute}
          allDay={values.allDay}
          todayIso={todayIso}
          otherIso={values.endDate}
          error={errors.start}
          selectRef={startRef}
          onDate={(partial) => setDate("start", partial)}
          onHour={(startHour) => patch({ startHour })}
          onMinute={(startMinute) => patch({ startMinute })}
        />
        <DateTimeField
          legend="Конец"
          iso={values.endDate}
          hour={values.endHour}
          minute={values.endMinute}
          allDay={values.allDay}
          todayIso={todayIso}
          otherIso={values.startDate}
          error={errors.end}
          selectRef={endRef}
          onDate={(partial) => setDate("end", partial)}
          onHour={(endHour) => patch({ endHour })}
          onMinute={(endMinute) => patch({ endMinute })}
        />
        <fieldset className="flex flex-col gap-2">
          <legend className="text-meta text-on-surface">Категория</legend>
          <div className="flex flex-wrap gap-2">
            {EVENT_CATEGORIES.map((category) => (
              <CategoryChoice
                key={category}
                formId={formId}
                category={category}
                checked={values.category === category}
                onSelect={(next) => patch({ category: next })}
              />
            ))}
          </div>
          {errors.category ? (
            <p className="text-meta text-error">{errors.category}</p>
          ) : null}
        </fieldset>
        <Field label="Описание" error={errors.description}>
          <Textarea
            ref={descriptionRef}
            name="description"
            value={values.description}
            maxLength={2000}
            onChange={(event) => {
              const description = event.target.value;
              setValues((current) => ({ ...current, description }));
              setErrors((current) => ({ ...current, description: undefined }));
            }}
          />
        </Field>
        <DialogFooter className="flex-wrap">
          {editing && eventId ? (
            <DeleteEventButton
              title={values.title.trim() || "Событие"}
              onDelete={() => onDelete(eventId)}
            />
          ) : null}
          <DialogClose className={buttonClassName("secondary")}>Закрыть</DialogClose>
          <Button type="submit" variant="primary">
            Сохранить событие
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function DateTimeField({
  legend,
  iso,
  hour,
  minute,
  allDay,
  todayIso,
  otherIso,
  error,
  selectRef,
  onDate,
  onHour,
  onMinute,
}: {
  legend: string;
  iso: string;
  hour: number;
  minute: number;
  allDay: boolean;
  todayIso: string;
  otherIso: string;
  error?: string;
  selectRef?: RefObject<HTMLSelectElement | null>;
  onDate: (partial: { year?: number; month?: number; day?: number }) => void;
  onHour: (hour: number) => void;
  onMinute: (minute: number) => void;
}) {
  const errorId = useId();
  const parts = splitIso(iso);
  const years = yearChoices(todayIso, iso, otherIso);
  const dayCount = daysInMonth(parts.year, parts.month);
  const describedBy = error ? errorId : undefined;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-meta text-on-surface">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        <Select
          ref={selectRef}
          aria-label={`${legend}, день`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="w-20"
          value={parts.day}
          onChange={(event) => onDate({ day: Number(event.target.value) })}
        >
          {Array.from({ length: dayCount }, (_, index) => index + 1).map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </Select>
        <Select
          aria-label={`${legend}, месяц`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="w-36"
          value={parts.month}
          onChange={(event) => onDate({ month: Number(event.target.value) })}
        >
          {MONTH_LABELS.map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          aria-label={`${legend}, год`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="w-24"
          value={parts.year}
          onChange={(event) => onDate({ year: Number(event.target.value) })}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </Select>
        {allDay ? null : (
          <>
            <Select
              aria-label={`${legend}, час`}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={describedBy}
              className="w-20"
              value={hour}
              onChange={(event) => onHour(Number(event.target.value))}
            >
              {Array.from({ length: 24 }, (_, value) => (
                <option key={value} value={value}>
                  {formatClock(value, 0).slice(0, 2)}
                </option>
              ))}
            </Select>
            <Select
              aria-label={`${legend}, минуты`}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={describedBy}
              className="w-20"
              value={minute}
              onChange={(event) => onMinute(Number(event.target.value))}
            >
              {MINUTE_STEPS.map((value) => (
                <option key={value} value={value}>
                  {String(value).padStart(2, "0")}
                </option>
              ))}
            </Select>
          </>
        )}
      </div>
      {error ? (
        <p id={errorId} className="text-meta text-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function CategoryChoice({
  formId,
  category,
  checked,
  onSelect,
}: {
  formId: string;
  category: EventCategory;
  checked: boolean;
  onSelect: (category: EventCategory) => void;
}) {
  return (
    <label className={choiceClassName}>
      <input
        type="radio"
        name={`${formId}-category`}
        value={category}
        checked={checked}
        className="size-4 accent-primary"
        onChange={() => onSelect(category)}
      />
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", EVENT_CATEGORY_CLASS[category])}
      />
      {EVENT_CATEGORY_LABEL[category]}
    </label>
  );
}

function DeleteEventButton({
  title,
  onDelete,
}: {
  title: string;
  onDelete: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="danger" className="mr-auto">
          Удалить событие
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Удалить событие?</AlertDialogTitle>
        <AlertDialogDescription>
          «{title}» пропадёт из календаря. В течение 8 секунд его можно вернуть.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onDelete}>
            Удалить событие
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
