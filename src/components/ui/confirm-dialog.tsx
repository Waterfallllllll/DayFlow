"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { previewAction } from "@/components/ui/preview-action";
import { toast } from "@/components/ui/sonner";

const ACTION_ERROR = "Не удалось выполнить действие. Повторите.";

export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  onConfirm,
  perform,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  perform?: () => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const ticket = useRef(0);

  function openChange(next: boolean) {
    if (!next) ticket.current += 1;
    setOpen(next);
    if (!next) setPending(false);
  }

  async function confirm() {
    if (pending) return;
    const current = ticket.current;
    setPending(true);
    let succeeded = false;
    try {
      succeeded = perform ? await perform() : (await previewAction()).ok;
    } catch {
      succeeded = false;
    }
    if (current !== ticket.current) return;
    setPending(false);
    if (!succeeded) {
      toast(ACTION_ERROR);
      return;
    }
    onConfirm();
    setOpen(false);
  }

  return (
    <AlertDialog open={open} onOpenChange={openChange}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <Button variant="danger" pending={pending} onClick={() => void confirm()}>
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
