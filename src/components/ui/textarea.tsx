"use client";

import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";
import { useFieldControl } from "@/components/ui/field-context";

const controlClassName =
  "w-full resize-y rounded-sm border border-border bg-surface px-3 py-3 text-body text-on-surface placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-[0.45] aria-invalid:border-error";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  const field = useFieldControl();

  return (
    <textarea
      {...field}
      {...props}
      className={cn(controlClassName, "min-h-24", className)}
    />
  );
}
