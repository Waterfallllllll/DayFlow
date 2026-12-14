"use client";

import { useRef, useState } from "react";
import { previewAction } from "@/components/ui/preview-action";
import { toast } from "@/components/ui/sonner";

const MARK_ERROR = "Не удалось сохранить отметку. Повторите.";

export function useHabitMark() {
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const pendingRef = useRef<string | null>(null);

  async function run(key: string, apply: () => void, rollback: () => void) {
    if (pendingRef.current) return;
    pendingRef.current = key;
    setPendingKey(key);
    apply();
    const result = await previewAction();
    if (!result.ok) rollback();
    pendingRef.current = null;
    setPendingKey(null);
    if (!result.ok) toast(MARK_ERROR);
  }

  return { pendingKey, run };
}
