import { z } from "zod";
import { DAILY_MASK } from "@/features/habits/domain/schedule";
import { HABIT_COLORS, type HabitFormValues } from "@/features/habits/types";

export const ACTIVE_HABIT_LIMIT = 12;
export const ACTIVE_HABIT_LIMIT_MESSAGE =
  "Активных привычек не больше двенадцати.";

const TITLE_REQUIRED = "Введите название.";
const TITLE_LONG = "Название не длиннее 80 символов.";
const NOTE_LONG = "Заметка не длиннее 240 символов.";
const WEEKDAY_REQUIRED = "Выберите хотя бы один день.";
const WEEKDAY_INVALID = "Проверьте дни недели.";

export const habitFieldsSchema = z
  .object({
    title: z
      .string({ error: TITLE_REQUIRED })
      .trim()
      .min(1, { error: TITLE_REQUIRED })
      .max(80, { error: TITLE_LONG }),
    note: z.string({ error: NOTE_LONG }).trim().max(240, { error: NOTE_LONG }),
    color: z.enum(HABIT_COLORS, { error: "Выберите цвет." }),
    schedule: z.enum(["DAILY", "WEEKDAYS"], { error: "Выберите расписание." }),
    weekdays: z
      .number({ error: WEEKDAY_INVALID })
      .int({ error: WEEKDAY_INVALID })
      .min(0, { error: WEEKDAY_INVALID })
      .max(127, { error: WEEKDAY_INVALID }),
  })
  .superRefine((value, ctx) => {
    if (value.schedule === "WEEKDAYS" && value.weekdays < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: WEEKDAY_REQUIRED,
      });
    }
  })
  .transform(
    (value): HabitFormValues => ({
      title: value.title,
      note: value.note,
      color: value.color,
      schedule: value.schedule,
      weekdays: value.schedule === "DAILY" ? DAILY_MASK : value.weekdays,
    }),
  );

export const habitIdSchema = z.object({
  id: z.uuid({ error: "Некорректная привычка." }),
});

export const toggleHabitSchema = z.object({
  habitId: z.uuid({ error: "Некорректная привычка." }),
  completedOn: z.iso.date({ error: "Некорректная дата." }).optional(),
});

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && fields[key] === undefined) {
      fields[key] = issue.message;
    }
  }

  return fields;
}
