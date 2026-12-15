import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TodayHabitList } from "@/features/habits/components/today-habit-list";
import type { HabitDraft } from "@/features/habits/types";
import { DAILY_MASK } from "@/features/habits/domain/schedule";

const toggleHabitCompletion = vi.fn();

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/features/habits/server/actions", () => ({
  createHabit: vi.fn(),
  toggleHabitCompletion: (...args: unknown[]) => toggleHabitCompletion(...args),
}));

vi.mock("@/components/ui/sonner", () => ({
  toast: vi.fn(),
}));

const todayIso = "2026-06-10";

function habit(partial: Partial<HabitDraft> = {}): HabitDraft {
  return {
    id: "habit-1",
    title: "Выпить воду",
    note: "",
    color: "BLUE",
    schedule: "DAILY",
    weekdays: DAILY_MASK,
    archived: false,
    completedOn: [],
    position: 1,
    ...partial,
  };
}

describe("TodayHabitList", () => {
  beforeEach(() => {
    toggleHabitCompletion.mockReset();
  });

  it("клик по привычке сразу меняет счётчик, отказ возвращает старый", async () => {
    const user = userEvent.setup();
    let resolvePersist!: (value: { ok: boolean }) => void;
    toggleHabitCompletion.mockImplementation(
      () =>
        new Promise<{ ok: boolean }>((resolve) => {
          resolvePersist = resolve;
        }),
    );

    render(
      <TodayHabitList
        className=""
        todayIso={todayIso}
        habits={[habit()]}
        activeCount={1}
      />,
    );

    expect(screen.getByText("0 из 1")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /Выпить воду/i }));
    expect(screen.getByText("1 из 1")).toBeInTheDocument();

    resolvePersist({ ok: false });
    await waitFor(() => {
      expect(screen.getByText("0 из 1")).toBeInTheDocument();
    });
  });
});
