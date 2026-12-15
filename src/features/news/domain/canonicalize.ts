const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "ref",
  "yclid",
]);

const TITLE_KEY_MAX = 180;

/** Канонический https-URL: хост в нижнем регистре, без hash и трекинг-параметров. */
export function canonicalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;

  parsed.hash = "";
  parsed.hostname = parsed.hostname.toLowerCase();

  const kept = new URLSearchParams();
  for (const [key, value] of parsed.searchParams.entries()) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) continue;
    kept.append(key, value);
  }
  const query = kept.toString();
  parsed.search = query ? `?${query}` : "";

  let href = parsed.href;
  if (href.endsWith("/") && parsed.pathname === "/") {
    href = href.slice(0, -1);
  }

  return href.slice(0, 500);
}

/** Нормализованный заголовок для дедупа по паре «заголовок + трое суток». */
export function titleKey(title: string): string {
  return title
    .toLocaleLowerCase("ru-RU")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TITLE_KEY_MAX);
}

export const TITLE_DEDUP_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

/** Две публикации с одним titleKey считаются дублем, если даты ближе трёх суток. */
export function isTitleDuplicate(
  leftPublishedAt: Date,
  rightPublishedAt: Date,
): boolean {
  return (
    Math.abs(leftPublishedAt.getTime() - rightPublishedAt.getTime()) <=
    TITLE_DEDUP_WINDOW_MS
  );
}
