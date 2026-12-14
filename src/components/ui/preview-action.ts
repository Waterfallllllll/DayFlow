"use client";

export type PreviewResult = { ok: true } | { ok: false };

const PREVIEW_ACTION_MS = 160;

/** Ответ учебной записи, пока нет сервера. Ошибка — `{ ok: false }`. */
export function acceptPreview(): PreviewResult {
  return { ok: true };
}

export function previewAction(): Promise<PreviewResult> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(acceptPreview()), PREVIEW_ACTION_MS);
  });
}
