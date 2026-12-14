"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";

export function Checkbox({ className, ...props }: ComponentProps<"input">) {
  return (
    <span className="inline-grid size-4 shrink-0">
      <input
        {...props}
        type="checkbox"
        className={cn(
          "dayflow-checkbox peer col-start-1 row-start-1 size-4 cursor-pointer appearance-none rounded-sm border border-border bg-neutral",
          "checked:border-primary checked:bg-primary",
          "disabled:cursor-not-allowed disabled:opacity-[0.45]",
          className,
        )}
      />
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="dayflow-checkbox-icon pointer-events-none col-start-1 row-start-1 size-4 text-on-primary opacity-0 peer-checked:opacity-100"
      >
        <path
          d="M3.5 8.2 6.4 11.1 12.5 4.9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
