"use client";

import { useId, type ReactNode } from "react";
import { FieldProvider } from "@/components/ui/field-context";
import { Label } from "@/components/ui/label";

type FieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, error, children }: FieldProps) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;

  return (
    <FieldProvider
      value={{
        id,
        describedBy: errorId,
        invalid: Boolean(error),
      }}
    >
      <div className="flex flex-col gap-2">
        <Label>{label}</Label>
        <div className="flex flex-col gap-1">
          {children}
          {error ? (
            <p id={errorId} className="text-meta text-error">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </FieldProvider>
  );
}
