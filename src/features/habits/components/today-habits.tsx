import { TodayHabitList } from "@/features/habits/components/today-habit-list";
import { getTodayHabits } from "@/features/habits/server/queries";

export async function TodayHabits({ className }: { className: string }) {
  const panel = await getTodayHabits();

  return (
    <TodayHabitList
      className={className}
      todayIso={panel.today}
      habits={panel.habits}
      activeCount={panel.activeCount}
    />
  );
}
