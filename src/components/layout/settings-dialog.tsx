"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { TIME_ZONES, isTimeZoneId, type TimeZoneId } from "@/features/calendar/domain/time";
import { Button, buttonClassName } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFieldControl } from "@/components/ui/field-context";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { profileFieldErrors, profileSchema } from "@/server/user/schema";
import { updateProfile } from "@/server/user/actions";

const selectClassName =
  "h-9 w-full cursor-pointer rounded-sm border border-border bg-surface px-3 text-body text-on-surface disabled:cursor-not-allowed disabled:opacity-[0.45]";

export function SettingsDialog({
  displayName,
  timeZone,
}: {
  displayName: string;
  timeZone: TimeZoneId;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(displayName);
  const [zone, setZone] = useState(timeZone);
  const [nameError, setNameError] = useState<string>();
  const [zoneError, setZoneError] = useState<string>();
  const ticket = useRef(0);
  const [, startTransition] = useTransition();

  function openChange(next: boolean) {
    if (!next && pending) return;
    if (!next) ticket.current += 1;
    if (next) {
      setName(displayName);
      setZone(timeZone);
      setNameError(undefined);
      setZoneError(undefined);
      setPending(false);
    }
    setOpen(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const parsed = profileSchema.safeParse({ displayName: name, timezone: zone });
    if (!parsed.success) {
      const fields = profileFieldErrors(parsed.error);
      setNameError(fields.displayName);
      setZoneError(fields.timezone);
      return;
    }

    const current = ticket.current;
    setPending(true);
    startTransition(async () => {
      let failure = "";
      let fields: { displayName?: string; timezone?: string } = {};
      try {
        const result = await updateProfile(parsed.data);
        if (!result.ok) {
          const source = result.error.fieldErrors;
          if (source?.displayName || source?.timezone) {
            fields = {
              displayName: source.displayName,
              timezone: source.timezone,
            };
          } else {
            failure = result.error.message;
          }
        }
      } catch {
        failure = "Не удалось выполнить действие. Повторите.";
      }
      if (current !== ticket.current) return;
      setPending(false);
      if (fields.displayName || fields.timezone) {
        setNameError(fields.displayName);
        setZoneError(fields.timezone);
      }
      if (failure) toast(failure);
      if (!failure && !fields.displayName && !fields.timezone) {
        toast("Настройки сохранены");
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button variant="secondary">Настройки</Button>
      </DialogTrigger>
      <DialogContent
        hideClose
        onEscapeKeyDown={(event) => {
          if (pending) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <DialogTitle>Настройки</DialogTitle>
        <DialogDescription className="sr-only">
          Имя и часовой пояс.
        </DialogDescription>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <Field label="Имя" error={nameError}>
            <Input
              name="displayName"
              value={name}
              maxLength={40}
              autoComplete="name"
              onChange={(event) => {
                setName(event.target.value);
                setNameError(undefined);
              }}
            />
          </Field>
          <Field label="Часовой пояс" error={zoneError}>
            <TimeZoneSelect
              value={zone}
              onChange={(next) => {
                setZone(next);
                setZoneError(undefined);
              }}
            />
          </Field>
          <DialogFooter>
            <DialogClose className={buttonClassName("secondary")} disabled={pending}>
              Закрыть
            </DialogClose>
            <Button type="submit" variant="primary" pending={pending}>
              Сохранить настройки
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TimeZoneSelect({
  value,
  onChange,
}: {
  value: TimeZoneId;
  onChange: (value: TimeZoneId) => void;
}) {
  const field = useFieldControl();

  return (
    <select
      {...field}
      name="timezone"
      value={value}
      className={selectClassName}
      onChange={(event) => {
        if (isTimeZoneId(event.target.value)) onChange(event.target.value);
      }}
    >
      {TIME_ZONES.map((zone) => (
        <option key={zone.id} value={zone.id}>
          {zone.label}
        </option>
      ))}
    </select>
  );
}
