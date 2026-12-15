import { z } from "zod";
import { eventFromForm, formFromEvent, validateEventForm } from "@/features/calendar/domain/events";
import {
  EVENT_CATEGORIES,
  type EventFormErrors,
  type EventFormValues,
} from "@/features/calendar/types";

const TIME_MESSAGE = "Проверьте время.";

function hourField() {
  return z
    .number({ error: TIME_MESSAGE })
    .int({ error: TIME_MESSAGE })
    .min(0, { error: TIME_MESSAGE })
    .max(23, { error: TIME_MESSAGE });
}

function minuteField() {
  return z
    .number({ error: "Минуты выбираются с шагом 15." })
    .int({ error: "Минуты выбираются с шагом 15." })
    .min(0, { error: "Минуты выбираются с шагом 15." })
    .max(59, { error: "Минуты выбираются с шагом 15." });
}

const FORM_FIELD: Record<string, keyof EventFormErrors> = {
  title: "title",
  description: "description",
  category: "category",
  start: "start",
  startDate: "start",
  startHour: "start",
  startMinute: "start",
  end: "end",
  endDate: "end",
  endHour: "end",
  endMinute: "end",
};

export function eventFieldsSchema(todayIso: string) {
  return z
    .object({
      title: z.string({ error: "Введите название." }).trim(),
      description: z
        .string({ error: "Описание не длиннее 2000 символов." })
        .trim(),
      allDay: z.boolean({ error: "Проверьте признак «весь день»." }),
      category: z.enum(EVENT_CATEGORIES, { error: "Выберите категорию." }),
      startDate: z.iso.date({ error: "Проверьте дату." }),
      startHour: hourField(),
      startMinute: minuteField(),
      endDate: z.iso.date({ error: "Проверьте дату." }),
      endHour: hourField(),
      endMinute: minuteField(),
    })
    .superRefine((value, ctx) => {
      const errors = validateEventForm(value, todayIso);

      for (const [key, message] of Object.entries(errors)) {
        if (!message) continue;
        ctx.addIssue({ code: "custom", path: [key], message });
      }
    })
    .transform((value): EventFormValues => formFromEvent(eventFromForm(value, "draft")));
}

export const eventIdSchema = z.object({
  id: z.uuid({ error: "Некорректное событие." }),
});

export function eventFieldErrors(error: z.ZodError): EventFormErrors {
  const fields: EventFormErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string") continue;
    const field = FORM_FIELD[key];
    if (!field || fields[field]) continue;
    fields[field] = issue.message;
  }

  return fields;
}
