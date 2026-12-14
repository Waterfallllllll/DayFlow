"use client";

import { useId } from "react";

export function DayProgress({
  completed,
  scheduled,
}: {
  completed: number;
  scheduled: number;
}) {
  const labelId = useId();

  return (
    <div className="pt-4">
      <p id={labelId} className="text-data-emphasis">
        <span className="sr-only">Сделано </span>
        {completed} из {scheduled}
      </p>
      <progress
        className="dayflow-progress mt-2 block"
        max={scheduled}
        value={completed}
        aria-labelledby={labelId}
      />
    </div>
  );
}
