"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";
import { useFieldControl } from "@/components/ui/field-context";

const controlClassName =
  "w-full rounded-sm border border-border bg-surface px-3 text-body text-on-surface placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-[0.45] aria-invalid:border-error";

export function Input({ className, ...props }: ComponentProps<"input">) {
  const field = useFieldControl();

  return (
    <input
      {...field}
      {...props}
      className={cn(controlClassName, "h-9", className)}
    />
  );
}
