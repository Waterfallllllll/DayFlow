"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { buttonClassName } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

const panelClassName =
  "dayflow-dialog fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-32px)] w-[min(28rem,calc(100%-32px))] flex-col gap-4 overflow-auto overscroll-contain rounded-md border border-border bg-surface p-4 text-on-surface shadow-overlay";

export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />;
}

export function DialogTrigger(
  props: ComponentProps<typeof DialogPrimitive.Trigger>,
) {
  return <DialogPrimitive.Trigger {...props} />;
}

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  hideClose?: boolean;
};

export function DialogContent({
  className,
  children,
  hideClose = false,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dayflow-overlay fixed inset-0 z-40" />
      <DialogPrimitive.Content
        className={cn(panelClassName, className)}
        {...props}
      >
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close className={buttonClassName("secondary", "self-end")}>
            Закрыть
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({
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

export function DialogDescription({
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

export function DialogClose(
  props: ComponentProps<typeof DialogPrimitive.Close>,
) {
  return <DialogPrimitive.Close {...props} />;
}

export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("flex justify-end gap-2", className)} {...props} />
  );
}
