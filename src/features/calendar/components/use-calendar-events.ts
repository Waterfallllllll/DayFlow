"use client";

import { useEffect, useState } from "react";
import { toast } from "@/components/ui/sonner";
import { eventSaveFailure, type EventSaveFailure } from "@/features/calendar/components/event-dialog";
import { blankEvent, formFromEvent } from "@/features/calendar/domain/events";
import type { EventDialogSession } from "@/features/calendar/components/event-dialog";
import { createEvent, deleteEvent, updateEvent } from "@/features/calendar/server/actions";
import type { CalendarEvent, EventFormValues } from "@/features/calendar/types";

export function useCalendarEvents(events: readonly CalendarEvent[]) {
  const [flashId, setFlashId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<EventDialogSession | null>(null);

  useEffect(() => {
    if (!flashId) return;
    const timer = window.setTimeout(() => setFlashId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [flashId]);

  function openCreate(date: string, hour?: number) {
    setSession({
      key: crypto.randomUUID(),
      mode: "create",
      initial: blankEvent(date, hour),
    });
    setOpen(true);
  }

  function openEdit(event: CalendarEvent) {
    setSession({
      key: `${event.id}:${crypto.randomUUID()}`,
      mode: "edit",
      eventId: event.id,
      initial: formFromEvent(event),
    });
    setOpen(true);
  }

  async function save(values: EventFormValues): Promise<EventSaveFailure | null> {
    if (!session) return { toast: "Не удалось выполнить действие. Повторите." };

    if (session.mode === "edit" && !session.eventId) {
      return { toast: "Не удалось выполнить действие. Повторите." };
    }

    const result =
      session.mode === "create"
        ? await createEvent(values)
        : await updateEvent({ id: session.eventId ?? "", ...values });

    if (!result.ok) return eventSaveFailure(result);
    setFlashId(result.data.id);
    toast(session.mode === "create" ? "Событие создано" : "Событие обновлено");
    return null;
  }

  async function remove(id: string): Promise<boolean> {
    const event = events.find((item) => item.id === id);
    if (!event) return false;

    const snapshot = formFromEvent(event);
    const result = await deleteEvent({ id });
    if (!result.ok) return false;

    setOpen(false);
    toast("Событие удалено", {
      duration: 8000,
      action: {
        label: "Вернуть",
        onClick: () => {
          void restore(snapshot);
        },
      },
    });
    return true;
  }

  async function restore(values: EventFormValues) {
    const result = await createEvent(values);
    if (!result.ok) {
      toast("Не удалось вернуть");
      return;
    }
    setFlashId(result.data.id);
    toast("Событие возвращено");
  }

  return {
    flashId,
    open,
    setOpen,
    session,
    openCreate,
    openEdit,
    save,
    remove,
  };
}
