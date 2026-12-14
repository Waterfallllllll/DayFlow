"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { buttonClassName } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export function Sheet(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />;
}

export function SheetTrigger(
  props: ComponentProps<typeof DialogPrimitive.Trigger>,
) {
  return <DialogPrimitive.Trigger {...props} />;
}

type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  hideClose?: boolean;
};

export function SheetContent({
  className,
  children,
  hideClose = false,
  ...props
}: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dayflow-overlay fixed inset-0 z-40" />
      <DialogPrimitive.Content
        className={cn(
          "dayflow-sheet fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col gap-4 overflow-auto overscroll-contain rounded-l-md border-l border-border bg-surface p-4 text-on-surface shadow-overlay",
          className,
        )}
        {...props}
      >
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close
            className={buttonClassName("secondary", "mt-auto self-end")}
          >
            Закрыть
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetTitle({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-zone-title", className)}
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-meta text-muted", className)}
      {...props}
    />
  );
}

export function SheetClose(
  props: ComponentProps<typeof DialogPrimitive.Close>,
) {
  return <DialogPrimitive.Close {...props} />;
}
