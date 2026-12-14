"use client";

import { createContext, useContext, type ReactNode } from "react";

type FieldState = {
  id: string;
  describedBy?: string;
  invalid: boolean;
};

const FieldContext = createContext<FieldState | null>(null);

export function FieldProvider({
  value,
  children,
}: {
  value: FieldState;
  children: ReactNode;
}) {
  return <FieldContext.Provider value={value}>{children}</FieldContext.Provider>;
}

export function useFieldContext() {
  return useContext(FieldContext);
}

export function useFieldControl() {
  const field = useContext(FieldContext);

  if (!field) {
    return {};
  }

  return {
    id: field.id,
    "aria-invalid": field.invalid || undefined,
    "aria-describedby": field.describedBy,
  };
}
