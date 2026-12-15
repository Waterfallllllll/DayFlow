import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventDialog } from "@/features/calendar/components/event-dialog";
import type { EventFormValues } from "@/features/calendar/types";

const todayIso = "2026-06-10";

const initial: EventFormValues = {
  title: "",
  description: "",
  allDay: false,
  category: "WORK",
  startDate: "2026-06-11",
  startHour: 10,
  startMinute: 0,
  endDate: "2026-06-11",
  endHour: 11,
  endMinute: 0,
};

describe("EventDialog", () => {
  it("пустое название показывает текст у поля и не вызывает действие", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(null);
    const onDelete = vi.fn().mockResolvedValue(true);

    render(
      <EventDialog
        open
        onOpenChange={() => undefined}
        session={{ key: "create", mode: "create", initial }}
        todayIso={todayIso}
        onSave={onSave}
        onDelete={onDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Сохранить событие" }));

    expect(await screen.findByText("Введите название.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("подтверждение удаления не вызывает действие до согласия", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(null);
    const onDelete = vi.fn().mockResolvedValue(true);

    render(
      <EventDialog
        open
        onOpenChange={() => undefined}
        session={{
          key: "edit",
          mode: "edit",
          eventId: "11111111-1111-4111-8111-111111111111",
          initial: { ...initial, title: "Созвон" },
        }}
        todayIso={todayIso}
        onSave={onSave}
        onDelete={onDelete}
      />,
    );

    const deleteTriggers = screen.getAllByRole("button", {
      name: "Удалить событие",
    });
    await user.click(deleteTriggers[0]!);

    expect(await screen.findByText("Удалить событие?")).toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Отмена" }));
    await waitFor(() => {
      expect(screen.queryByText("Удалить событие?")).not.toBeInTheDocument();
    });
    expect(onDelete).not.toHaveBeenCalled();
  });
});
