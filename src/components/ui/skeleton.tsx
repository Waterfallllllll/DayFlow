import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";

type SkeletonProps = ComponentProps<"div"> & {
  label: string;
};

export function Skeleton({ label, className, ...props }: SkeletonProps) {
  return (
    <div role="status" className={cn("rounded-sm bg-surface-active", className)} {...props}>
      <span className="sr-only">{label}</span>
    </div>
  );
}
