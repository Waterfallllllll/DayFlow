"use client";

import { TIME_ZONES, type TimeZoneId } from "@/features/calendar/domain/time";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFieldControl } from "@/components/ui/field-context";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const selectClassName =
  "h-9 w-full cursor-pointer rounded-sm border border-border bg-surface px-3 text-body text-on-surface disabled:cursor-not-allowed disabled:opacity-[0.45]";

function TimeZoneSelect({ defaultValue }: { defaultValue: TimeZoneId }) {
  const field = useFieldControl();

  return (
    <select
      {...field}
      name="timezone"
      defaultValue={defaultValue}
      className={selectClassName}
    >
      {TIME_ZONES.map((zone) => (
        <option key={zone.id} value={zone.id}>
          {zone.label}
        </option>
      ))}
    </select>
  );
}

export function SettingsDialog({
  displayName,
  timeZone,
}: {
  displayName: string;
  timeZone: TimeZoneId;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Настройки</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Настройки</DialogTitle>
        <DialogDescription className="sr-only">
          Имя и часовой пояс.
        </DialogDescription>
        <div className="flex flex-col gap-4">
          <Field label="Имя">
            <Input
              name="displayName"
              defaultValue={displayName}
              required
              minLength={1}
              maxLength={40}
              autoComplete="name"
            />
          </Field>
          <Field label="Часовой пояс">
            <TimeZoneSelect defaultValue={timeZone} />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}
