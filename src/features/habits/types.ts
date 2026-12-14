export const HABIT_COLORS = ["MOSS", "AMBER", "BLUE", "ROSE", "VIOLET"] as const;

export type HabitColor = (typeof HABIT_COLORS)[number];

export type HabitScheduleKind = "DAILY" | "WEEKDAYS";

export type HabitDraft = {
  id: string;
  title: string;
  note: string;
  color: HabitColor;
  schedule: HabitScheduleKind;
  weekdays: number;
  archived: boolean;
  completedOn: string[];
  position: number;
};

export type HabitFormValues = {
  title: string;
  note: string;
  color: HabitColor;
  schedule: HabitScheduleKind;
  weekdays: number;
};

export type HabitTodayPanel = {
  today: string;
  activeCount: number;
  completed: number;
  scheduled: number;
  habits: HabitDraft[];
};

export type HabitDetail = HabitDraft;

export type HabitToggleResult = {
  completed: boolean;
  progress: { completed: number; scheduled: number };
  streak: number;
};

export type HabitCalendarDay = {
  iso: string;
  label: string;
  weekday: number;
};

export const HABIT_COLOR_LABEL: Record<HabitColor, string> = {
  MOSS: "Мох",
  AMBER: "Янтарь",
  BLUE: "Синий",
  ROSE: "Роза",
  VIOLET: "Фиолетовый",
};

export const HABIT_COLOR_CLASS: Record<HabitColor, string> = {
  MOSS: "bg-habit-moss",
  AMBER: "bg-habit-amber",
  BLUE: "bg-habit-blue",
  ROSE: "bg-habit-rose",
  VIOLET: "bg-habit-violet",
};

export const WEEKDAY_OPTIONS = [
  { bit: 0, short: "пн", long: "понедельник" },
  { bit: 1, short: "вт", long: "вторник" },
  { bit: 2, short: "ср", long: "среда" },
  { bit: 3, short: "чт", long: "четверг" },
  { bit: 4, short: "пт", long: "пятница" },
  { bit: 5, short: "сб", long: "суббота" },
  { bit: 6, short: "вс", long: "воскресенье" },
] as const;
