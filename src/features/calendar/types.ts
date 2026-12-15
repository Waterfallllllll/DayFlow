export const EVENT_CATEGORIES = ["WORK", "PERSONAL", "HEALTH", "FOCUS"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  WORK: "Дела",
  PERSONAL: "Личное",
  HEALTH: "Здоровье",
  FOCUS: "Фокус",
};

export const EVENT_CATEGORY_CLASS: Record<EventCategory, string> = {
  WORK: "bg-cat-work",
  PERSONAL: "bg-cat-personal",
  HEALTH: "bg-cat-health",
  FOCUS: "bg-cat-focus",
};

export const CALENDAR_VIEWS = ["month", "week", "day"] as const;

export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export const CALENDAR_VIEW_LABEL: Record<CalendarView, string> = {
  month: "Месяц",
  week: "Неделя",
  day: "День",
};

export type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  allDay: boolean;
  category: EventCategory;
  startDate: string;
  startHour: number;
  startMinute: number;
  endDate: string;
  endHour: number;
  endMinute: number;
};

export type EventFormValues = Omit<CalendarEvent, "id">;

export type EventFormErrors = {
  title?: string;
  description?: string;
  start?: string;
  end?: string;
  category?: string;
};

export const MONTH_LABELS = [
  "январь",
  "февраль",
  "март",
  "апрель",
  "май",
  "июнь",
  "июль",
  "август",
  "сентябрь",
  "октябрь",
  "ноябрь",
  "декабрь",
] as const;

export const MINUTE_STEPS = [0, 15, 30, 45] as const;

/** Видимое окно недели и дня: с 07:00 до 22:00. */
export const GRID_START_HOUR = 7;
export const GRID_END_HOUR = 22;
