import { addIsoDays, addIsoYears } from "@/features/calendar/domain/dates";
import {
  formatIsoDate,
  hourInTimeZone,
  minuteInTimeZone,
  zonedWallTime,
} from "@/features/calendar/domain/time";
import {
  EVENT_CATEGORIES,
  GRID_END_HOUR,
  GRID_START_HOUR,
  MINUTE_STEPS,
  type CalendarEvent,
  type EventCategory,
  type EventFormErrors,
  type EventFormValues,
} from "@/features/calendar/types";

const MINUTE_SET = new Set<number>(MINUTE_STEPS);
const MAX_DURATION_MINUTES = 14 * 24 * 60;
const WINDOW_START = GRID_START_HOUR * 60;
const WINDOW_END = GRID_END_HOUR * 60;
const WINDOW = WINDOW_END - WINDOW_START;

export type EventInterval = {
  start: number;
  end: number;
};

export function civilMinutes(iso: string, hour: number, minute: number): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / 60_000 + hour * 60 + minute;
}

/**
 * «Весь день» в форме — включительно по последнему дню.
 * Интервал для сравнения — полуоткрытый: полночь начала и полночь после конца.
 */
export function eventInterval(
  event: Pick<
    CalendarEvent,
    | "allDay"
    | "startDate"
    | "startHour"
    | "startMinute"
    | "endDate"
    | "endHour"
    | "endMinute"
  >,
): EventInterval {
  if (event.allDay) {
    return {
      start: civilMinutes(event.startDate, 0, 0),
      end: civilMinutes(addIsoDays(event.endDate, 1), 0, 0),
    };
  }

  return {
    start: civilMinutes(event.startDate, event.startHour, event.startMinute),
    end: civilMinutes(event.endDate, event.endHour, event.endMinute),
  };
}

export function coversDay(event: CalendarEvent, iso: string): boolean {
  const dayStart = civilMinutes(iso, 0, 0);
  const dayEnd = civilMinutes(addIsoDays(iso, 1), 0, 0);
  const interval = eventInterval(event);
  return interval.start < dayEnd && interval.end > dayStart;
}

export function eventsOnDay(events: readonly CalendarEvent[], iso: string): CalendarEvent[] {
  return events
    .filter((event) => coversDay(event, iso))
    .sort((left, right) => {
      if (left.allDay !== right.allDay) return left.allDay ? -1 : 1;
      return eventInterval(left).start - eventInterval(right).start;
    });
}

export function upcomingEvents(
  events: readonly CalendarEvent[],
  todayIso: string,
  hour: number,
  minute: number,
  limit: number,
): CalendarEvent[] {
  const now = civilMinutes(todayIso, hour, minute);

  return events
    .filter((event) => eventInterval(event).end > now)
    .sort((left, right) => {
      const delta = eventInterval(left).start - eventInterval(right).start;
      if (delta !== 0) return delta;
      return left.title.localeCompare(right.title, "ru");
    })
    .slice(0, limit);
}

export type DaySlice =
  | { kind: "all-day" }
  | { kind: "timed"; startMin: number; endMin: number; outside: boolean };

export function sliceOnDay(event: CalendarEvent, iso: string): DaySlice | null {
  if (!coversDay(event, iso)) return null;
  if (event.allDay) return { kind: "all-day" };

  const dayStart = civilMinutes(iso, 0, 0);
  const interval = eventInterval(event);
  const startMin = Math.max(0, interval.start - dayStart);
  const endMin = Math.min(24 * 60, interval.end - dayStart);

  if (endMin <= startMin) return null;
  if (startMin === 0 && endMin === 24 * 60) return { kind: "all-day" };

  return {
    kind: "timed",
    startMin,
    endMin,
    outside: startMin < WINDOW_START || endMin > WINDOW_END,
  };
}

export type TimedPlacement = {
  event: CalendarEvent;
  startMin: number;
  endMin: number;
  outside: boolean;
  column: number;
  columns: number;
  top: number;
  height: number;
};

export type DayLayout = {
  allDay: CalendarEvent[];
  timed: TimedPlacement[];
  outside: CalendarEvent[];
};

type TimedSlice = {
  event: CalendarEvent;
  startMin: number;
  endMin: number;
  outside: boolean;
};

function rangesOverlap(left: TimedSlice, right: TimedSlice): boolean {
  return left.startMin < right.endMin && right.startMin < left.endMin;
}

function barGeometry(startMin: number, endMin: number): { top: number; height: number } {
  let start = startMin;
  let end = endMin;

  if (end <= WINDOW_START) {
    start = WINDOW_START;
    end = WINDOW_START + WINDOW * 0.03;
  } else if (start >= WINDOW_END) {
    start = WINDOW_END - WINDOW * 0.03;
    end = WINDOW_END;
  } else {
    start = Math.max(start, WINDOW_START);
    end = Math.min(end, WINDOW_END);
  }

  const top = ((start - WINDOW_START) / WINDOW) * 100;
  const height = Math.max(((end - start) / WINDOW) * 100, 3);
  return { top: Math.min(top, 100 - height), height };
}

export function placeDay(events: readonly CalendarEvent[], iso: string): DayLayout {
  const allDay: CalendarEvent[] = [];
  const timedSlices: TimedSlice[] = [];
  const outside: CalendarEvent[] = [];

  for (const event of eventsOnDay(events, iso)) {
    const slice = sliceOnDay(event, iso);
    if (!slice) continue;
    if (slice.kind === "all-day") {
      allDay.push(event);
      continue;
    }
    timedSlices.push({ event, ...slice });
    if (slice.outside) outside.push(event);
  }

  const sorted = [...timedSlices].sort(
    (left, right) => left.startMin - right.startMin || left.endMin - right.endMin,
  );
  const columnEnds: number[] = [];
  const assigned: { item: TimedSlice; column: number }[] = [];

  for (const item of sorted) {
    let column = columnEnds.findIndex((end) => end <= item.startMin);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(item.endMin);
    } else {
      columnEnds[column] = item.endMin;
    }
    assigned.push({ item, column });
  }

  const clusters: { item: TimedSlice; column: number }[][] = [];

  for (const entry of assigned) {
    let cluster = clusters.find((group) =>
      group.some((other) => rangesOverlap(other.item, entry.item)),
    );
    if (!cluster) {
      cluster = [];
      clusters.push(cluster);
    }
    cluster.push(entry);
  }

  const timed = clusters.flatMap((group) => {
    const columns = Math.max(...group.map((entry) => entry.column)) + 1;
    return group.map((entry) => {
      const geometry = barGeometry(entry.item.startMin, entry.item.endMin);
      return {
        event: entry.item.event,
        startMin: entry.item.startMin,
        endMin: entry.item.endMin,
        outside: entry.item.outside,
        column: entry.column,
        columns,
        top: geometry.top,
        height: geometry.height,
      };
    });
  });

  return { allDay, timed, outside };
}

function isCategory(value: string): value is EventCategory {
  return EVENT_CATEGORIES.some((category) => category === value);
}

export function validateEventForm(
  values: EventFormValues,
  todayIso: string,
): EventFormErrors {
  const errors: EventFormErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  if (title.length === 0) {
    errors.title = "Введите название.";
  } else if (title.length > 120) {
    errors.title = "Название не длиннее 120 символов.";
  }

  if (description.length > 2000) {
    errors.description = "Описание не длиннее 2000 символов.";
  }

  if (!isCategory(values.category)) {
    errors.category = "Выберите категорию.";
  }

  const earliest = addIsoYears(todayIso, -2);
  const latest = addIsoYears(todayIso, 2);

  if (values.startDate < earliest || values.startDate > latest) {
    errors.start =
      "Начало не раньше чем два года назад и не позже чем через два года.";
  }

  if (!values.allDay) {
    const minutesOk =
      MINUTE_SET.has(values.startMinute) && MINUTE_SET.has(values.endMinute);
    const hoursOk =
      values.startHour >= 0 &&
      values.startHour <= 23 &&
      values.endHour >= 0 &&
      values.endHour <= 23;

    if (!minutesOk || !hoursOk) {
      errors.end = "Минуты выбираются с шагом 15.";
    }
  }

  if (!errors.end && !errors.start) {
    const interval = eventInterval(values);
    if (interval.end <= interval.start) {
      errors.end = "Конец должен быть позже начала.";
    } else if (interval.end - interval.start > MAX_DURATION_MINUTES) {
      errors.end = "Событие не длиннее 14 суток.";
    }
  }

  return errors;
}

export function eventFromForm(values: EventFormValues, id: string): CalendarEvent {
  return {
    id,
    title: values.title.trim(),
    description: values.description.trim(),
    allDay: values.allDay,
    category: values.category,
    startDate: values.startDate,
    endDate: values.endDate,
    startHour: values.allDay ? 0 : values.startHour,
    startMinute: values.allDay ? 0 : values.startMinute,
    endHour: values.allDay ? 0 : values.endHour,
    endMinute: values.allDay ? 0 : values.endMinute,
  };
}

export function formFromEvent(event: CalendarEvent): EventFormValues {
  return {
    title: event.title,
    description: event.description,
    allDay: event.allDay,
    category: event.category,
    startDate: event.startDate,
    startHour: event.startHour,
    startMinute: event.startMinute,
    endDate: event.endDate,
    endHour: event.endHour,
    endMinute: event.endMinute,
  };
}

function plainInstant(value: Date): Date {
  return new Date(value.getTime());
}

/** Стенные поля формы как UTC. «Весь день» — полуинтервал местных полуночей. */
export function eventInstants(
  event: EventFormValues,
  timeZone: string,
): { startsAt: Date; endsAt: Date } {
  if (event.allDay) {
    return {
      startsAt: plainInstant(zonedWallTime(event.startDate, 0, 0, timeZone)),
      endsAt: plainInstant(
        zonedWallTime(addIsoDays(event.endDate, 1), 0, 0, timeZone),
      ),
    };
  }

  return {
    startsAt: plainInstant(
      zonedWallTime(event.startDate, event.startHour, event.startMinute, timeZone),
    ),
    endsAt: plainInstant(
      zonedWallTime(event.endDate, event.endHour, event.endMinute, timeZone),
    ),
  };
}

export function eventFromInstants(
  row: {
    id: string;
    title: string;
    description: string | null;
    allDay: boolean;
    category: EventCategory;
    startsAt: Date;
    endsAt: Date;
  },
  timeZone: string,
): CalendarEvent {
  const startDate = formatIsoDate(row.startsAt, timeZone);
  const endDate = formatIsoDate(row.endsAt, timeZone);

  if (row.allDay) {
    return {
      id: row.id,
      title: row.title,
      description: row.description ?? "",
      allDay: true,
      category: row.category,
      startDate,
      startHour: 0,
      startMinute: 0,
      endDate: addIsoDays(endDate, -1),
      endHour: 0,
      endMinute: 0,
    };
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    allDay: false,
    category: row.category,
    startDate,
    startHour: hourInTimeZone(row.startsAt, timeZone),
    startMinute: minuteInTimeZone(row.startsAt, timeZone),
    endDate,
    endHour: hourInTimeZone(row.endsAt, timeZone),
    endMinute: minuteInTimeZone(row.endsAt, timeZone),
  };
}

/** Событие пересекает включительный местный диапазон дней. */
export function overlapsLocalRange(
  event: Pick<
    CalendarEvent,
    | "allDay"
    | "startDate"
    | "startHour"
    | "startMinute"
    | "endDate"
    | "endHour"
    | "endMinute"
  >,
  startIso: string,
  endIso: string,
): boolean {
  const rangeStart = civilMinutes(startIso, 0, 0);
  const rangeEnd = civilMinutes(addIsoDays(endIso, 1), 0, 0);
  const interval = eventInterval(event);
  return interval.start < rangeEnd && interval.end > rangeStart;
}

/** Окно запроса с запасом в сутки, чтобы событие у полуночи не выпало из выборки. */
export function bufferedRangeInstants(
  startIso: string,
  endIso: string,
  timeZone: string,
): { from: Date; to: Date } {
  return {
    from: plainInstant(zonedWallTime(addIsoDays(startIso, -1), 0, 0, timeZone)),
    to: plainInstant(zonedWallTime(addIsoDays(endIso, 2), 0, 0, timeZone)),
  };
}

export function blankEvent(date: string, hour = 10): EventFormValues {
  const startHour = Math.min(Math.max(hour, 0), 23);
  const endTotal = startHour * 60 + 60;
  const crossesMidnight = endTotal >= 24 * 60;

  return {
    title: "",
    description: "",
    allDay: false,
    category: "WORK",
    startDate: date,
    startHour,
    startMinute: 0,
    endDate: crossesMidnight ? addIsoDays(date, 1) : date,
    endHour: Math.floor(endTotal / 60) % 24,
    endMinute: 0,
  };
}
