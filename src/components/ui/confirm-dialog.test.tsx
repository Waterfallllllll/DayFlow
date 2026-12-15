import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";

describe("ConfirmDialog", () => {
  it("не вызывает действие до согласия", async () => {
    const user = userEvent.setup();
    const perform = vi.fn().mockResolvedValue(true);
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        title="Удалить событие?"
        description="Событие пропадёт из календаря."
        confirmLabel="Удалить событие"
        perform={perform}
        onConfirm={onConfirm}
        trigger={<Button type="button">Удалить событие</Button>}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Удалить событие" }));
    expect(await screen.findByText("Удалить событие?")).toBeInTheDocument();
    expect(perform).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Отмена" }));
    await waitFor(() => {
      expect(screen.queryByText("Удалить событие?")).not.toBeInTheDocument();
    });
    expect(perform).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
