"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";
import { useFieldControl } from "@/components/ui/field-context";

const controlClassName =
  "h-9 rounded-sm border border-border bg-surface px-3 text-body text-on-surface disabled:cursor-not-allowed disabled:opacity-[0.45] aria-invalid:border-error";

export function Select({ className, ...props }: ComponentProps<"select">) {
  const field = useFieldControl();

  return (
    <select
      {...field}
      {...props}
      className={cn(controlClassName, "w-full cursor-pointer", className)}
    />
  );
}
