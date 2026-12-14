"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { buttonClassName, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

const panelClassName =
  "dayflow-dialog fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-32px)] w-[min(28rem,calc(100%-32px))] flex-col gap-4 overflow-auto overscroll-contain rounded-md border border-border bg-surface p-4 text-on-surface shadow-overlay";

export function AlertDialog(
  props: ComponentProps<typeof AlertDialogPrimitive.Root>,
) {
  return <AlertDialogPrimitive.Root {...props} />;
}

export function AlertDialogTrigger(
  props: ComponentProps<typeof AlertDialogPrimitive.Trigger>,
) {
  return <AlertDialogPrimitive.Trigger {...props} />;
}

export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="dayflow-overlay fixed inset-0 z-40" />
      <AlertDialogPrimitive.Content
        className={cn(panelClassName, className)}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      className={cn("text-zone-title", className)}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      className={cn("text-meta text-muted", className)}
      {...props}
    />
  );
}

export function AlertDialogCancel({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      className={buttonClassName("secondary", className)}
      type="button"
      {...props}
    />
  );
}

export function AlertDialogAction({
  className,
  variant = "danger",
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Action> & {
  variant?: ButtonVariant;
}) {
  return (
    <AlertDialogPrimitive.Action
      className={buttonClassName(variant, className)}
      type="button"
      {...props}
    />
  );
}

export function AlertDialogFooter({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div className={cn("flex justify-end gap-2", className)} {...props} />
  );
}
