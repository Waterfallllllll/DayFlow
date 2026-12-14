"use client";

import { useState } from "react";

export function usePropState<T>(value: T) {
  const [current, setCurrent] = useState(value);
  const [source, setSource] = useState(value);

  if (!Object.is(source, value)) {
    setSource(value);
    setCurrent(value);
  }

  return [current, setCurrent] as const;
}
