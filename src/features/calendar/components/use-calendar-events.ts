"use client";

import { useEffect, useState } from "react";
import { acceptPreview } from "@/components/ui/preview-action";
import { toast } from "@/components/ui/sonner";
import {
  blankEvent,
  eventFromForm,
  formFromEvent,
} from "@/features/calendar/domain/events";
import type { EventDialogSession } from "@/features/calendar/components/event-dialog";
import { previewEvents } from "@/features/calendar/preview";
import type { CalendarEvent, EventFormValues } from "@/features/calendar/types";

export function useCalendarEvents(todayIso: string) {
  const [events, setEvents] = useState<CalendarEvent[]>(() => previewEvents(todayIso));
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

  function save(values: EventFormValues) {
    if (!session) return;

    if (session.mode === "create") {
      const id = crypto.randomUUID();
      setEvents((current) => [...current, eventFromForm(values, id)]);
      setFlashId(id);
      toast("Событие создано");
    } else if (session.eventId) {
      const id = session.eventId;
      setEvents((current) =>
        current.map((event) => (event.id === id ? eventFromForm(values, id) : event)),
      );
      setFlashId(id);
      toast("Событие обновлено");
    }

    setOpen(false);
  }

  function remove(id: string) {
    const event = events.find((item) => item.id === id);
    if (!event) return;

    setEvents((current) => current.filter((item) => item.id !== id));
    setOpen(false);
    toast("Событие удалено", {
      duration: 8000,
      action: {
        label: "Вернуть",
        onClick: () => {
          if (!acceptPreview().ok) {
            toast("Не удалось вернуть");
            return;
          }
          const restoredId = crypto.randomUUID();
          setEvents((current) => [...current, { ...event, id: restoredId }]);
          setFlashId(restoredId);
          toast("Событие возвращено");
        },
      },
    });
  }

  return {
    events,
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
