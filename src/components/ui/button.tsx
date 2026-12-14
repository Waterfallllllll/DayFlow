"use client";

import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/components/ui/cn";

const buttonBase =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-sm px-3 text-row-title whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-[0.45]";

const buttonVariants = {
  primary: "bg-primary text-on-primary",
  secondary: "bg-neutral text-on-surface hover:bg-surface-hover",
  danger: "bg-surface text-error hover:bg-surface-hover",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  pending?: boolean;
  asChild?: boolean;
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  return cn(buttonBase, buttonVariants[variant], className);
}

export function Button({
  variant = "primary",
  pending = false,
  asChild = false,
  className,
  type,
  disabled,
  ...props
}: ButtonProps) {
  const shared = {
    className: buttonClassName(variant, className),
    "aria-busy": pending || undefined,
    "data-pending": pending ? "" : undefined,
    disabled: disabled || pending || undefined,
    ...props,
  };

  if (asChild) {
    return <Slot.Root {...shared} />;
  }

  return <button type={type ?? "button"} {...shared} />;
}
