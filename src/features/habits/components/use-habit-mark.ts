"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "@/components/ui/sonner";

const MARK_ERROR = "Не удалось сохранить отметку. Повторите.";

export function useHabitMark() {
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const pendingRef = useRef<string | null>(null);
  const [, startTransition] = useTransition();

  function run(
    key: string,
    apply: () => void,
    rollback: () => void,
    persist: () => Promise<{ ok: boolean }>,
  ) {
    if (pendingRef.current) return;
    pendingRef.current = key;
    setPendingKey(key);
    apply();

    startTransition(async () => {
      let ok = false;
      try {
        ok = (await persist()).ok;
      } catch {
        ok = false;
      }
      if (!ok) rollback();
      pendingRef.current = null;
      setPendingKey(null);
      if (!ok) toast(MARK_ERROR);
    });
  }

  return { pendingKey, run };
}
