"use client";

import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";
import { useFieldContext } from "@/components/ui/field-context";

export function Label({
  className,
  ...props
}: ComponentProps<typeof LabelPrimitive.Root>) {
  const field = useFieldContext();

  return (
    <LabelPrimitive.Root
      {...props}
      htmlFor={props.htmlFor ?? field?.id}
      className={cn("text-meta text-on-surface", className)}
    />
  );
}
