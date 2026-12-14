"use client";

import { Button } from "@/components/ui/button";

export default function RootError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-content-max flex-col items-start gap-4 px-4 py-4 lg:px-6 lg:py-6">
      <h1 className="text-page-title">Не удалось загрузить страницу</h1>
      <Button type="button" onClick={() => retry()}>
        Повторить
      </Button>
    </main>
  );
}
