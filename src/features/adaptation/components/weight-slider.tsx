"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { WEIGHT_MAX, WEIGHT_MIN, WEIGHT_STEP } from "@/features/adaptation/domain/constants";
import {
  BASELINE_RATIO,
  formatMilliweight,
  snapWeight,
  weightRatio,
} from "@/features/adaptation/domain/weight";

const PENDING_MS = 400;

function thumbStop(ratio: number): string {
  return `calc(${ratio} * (100% - var(--slider-thumb-size)) + (var(--slider-thumb-size) / 2))`;
}

export function WeightSlider({
  title,
  weight,
  onCommit,
}: {
  title: string;
  weight: number;
  onCommit: (next: number, previous: number) => boolean;
}) {
  const inputId = useId();
  const timer = useRef<number | null>(null);
  const pendingRef = useRef(false);
  const [draft, setDraft] = useState(weight);
  const [pending, setPending] = useState(false);
  const [seenWeight, setSeenWeight] = useState(weight);

  if (weight !== seenWeight) {
    setSeenWeight(weight);
    setDraft(weight);
    setPending(false);
  }

  useEffect(() => {
    return () => {
      pendingRef.current = false;
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, [weight]);

  function commit(next: number) {
    if (pendingRef.current || next === weight || next === snapWeight(weight)) return;
    pendingRef.current = true;
    setPending(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      const applied = onCommit(next, weight);
      if (applied) return;
      pendingRef.current = false;
      setDraft(weight);
      setPending(false);
    }, PENDING_MS);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-border py-3 md:grid-cols-[11rem_4.5rem_minmax(0,1fr)]">
      <label htmlFor={inputId} className="text-row-title">
        {title}
      </label>
      <span className="text-data md:text-right">{formatMilliweight(weight)}</span>
      <div
        className={cn(
          "dayflow-weight col-span-2 md:col-span-1",
          pending && "opacity-[0.45]",
        )}
      >
        <div className="dayflow-weight-track" aria-hidden="true">
          <div
            className="dayflow-weight-fill"
            style={{ inlineSize: thumbStop(weightRatio(draft)) }}
          />
        </div>
        <span
          className="dayflow-weight-tick"
          style={{ insetInlineStart: thumbStop(BASELINE_RATIO) }}
          aria-hidden="true"
        />
        <input
          id={inputId}
          className="dayflow-range"
          type="range"
          min={WEIGHT_MIN}
          max={WEIGHT_MAX}
          step={WEIGHT_STEP}
          value={draft}
          disabled={pending}
          aria-busy={pending || undefined}
          aria-valuetext={formatMilliweight(draft)}
          onInput={(event) => {
            if (pending) return;
            setDraft(snapWeight(Number(event.currentTarget.value)));
          }}
          onChange={(event) => {
            const next = snapWeight(Number(event.currentTarget.value));
            setDraft(next);
            commit(next);
          }}
        />
      </div>
    </div>
  );
}
