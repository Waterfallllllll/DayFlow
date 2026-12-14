import { TodayHabitList } from "@/features/habits/components/today-habit-list";

export function TodayHabits({
  className,
  todayIso,
}: {
  className: string;
  todayIso: string;
}) {
  return <TodayHabitList className={className} todayIso={todayIso} />;
}
