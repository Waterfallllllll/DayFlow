import { XMLParser } from "fast-xml-parser";
import { z } from "zod";
import { canonicalizeUrl, titleKey } from "@/features/news/domain/canonicalize";

export type ParsedFeedItem = {
  title: string;
  summary: string;
  canonicalUrl: string;
  externalGuid: string;
  publishedAt: Date;
  titleKey: string;
};

const TITLE_MAX = 300;
const SUMMARY_MAX = 600;
const GUID_MAX = 500;

const textSchema = z.union([
  z.string(),
  z.number(),
  z.object({ "#text": z.union([z.string(), z.number()]).optional() }),
]);

function asText(value: unknown): string {
  const parsed = textSchema.safeParse(value);
  if (!parsed.success) return "";
  if (typeof parsed.data === "object") {
    return parsed.data["#text"] == null ? "" : String(parsed.data["#text"]);
  }
  return String(parsed.data);
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

/** Убирает HTML-теги и сущности до обычной строки. */
export function stripHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(value: string, max: number): string {
  return value.length <= max ? value : value.slice(0, max);
}

function parseDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function attr(node: unknown, name: string): string {
  if (!node || typeof node !== "object") return "";
  const record = node as Record<string, unknown>;
  return asText(record[`@_${name}`]);
}

function pickLink(node: unknown): string {
  if (!node || typeof node !== "object") return asText(node);

  const record = node as Record<string, unknown>;
  if (record.link != null) {
    const links = asArray(record.link);
    const alternate = links.find((link) => {
      const rel = attr(link, "rel").toLowerCase();
      return !rel || rel === "alternate";
    });
    const href = attr(alternate ?? links[0], "href");
    if (href) return href;
    const text = asText(alternate ?? links[0]);
    if (text) return text;
  }

  return asText(record.link);
}

function pickGuid(node: Record<string, unknown>, canonicalUrl: string): string {
  const guid = asText(node.guid) || asText(node.id) || canonicalUrl;
  return clip(guid.trim() || canonicalUrl, GUID_MAX);
}

function toItem(node: unknown, fallbackDate: Date): ParsedFeedItem | null {
  if (!node || typeof node !== "object") return null;
  const record = node as Record<string, unknown>;

  const title = clip(stripHtml(asText(record.title)), TITLE_MAX);
  if (!title) return null;

  const link = pickLink(record);
  const canonical = canonicalizeUrl(link);
  if (!canonical) return null;

  const summaryRaw =
    asText(record.description) ||
    asText(record.summary) ||
    asText(record.content) ||
    "";
  const summary = clip(stripHtml(summaryRaw), SUMMARY_MAX);

  const published =
    parseDate(asText(record.pubDate)) ??
    parseDate(asText(record.published)) ??
    parseDate(asText(record.updated)) ??
    fallbackDate;

  return {
    title,
    summary,
    canonicalUrl: canonical,
    externalGuid: pickGuid(record, canonical),
    publishedAt: published,
    titleKey: titleKey(title),
  };
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  removeNSPrefix: true,
  // Внешние сущности библиотека отклоняет; подстановку ограничиваем лимитами.
  processEntities: {
    enabled: true,
    maxEntitySize: 1024,
    maxEntityCount: 32,
    maxExpandedLength: 50_000,
    maxTotalExpansions: 64,
  },
  isArray: (name) => name === "item" || name === "entry" || name === "link",
});

/** Разбор RSS 2.0 или Atom из строки. Сеть не используется. */
export function parseFeedXml(xml: string, fetchedAt = new Date()): ParsedFeedItem[] {
  if (!xml.trim()) return [];

  let root: unknown;
  try {
    root = parser.parse(xml);
  } catch {
    return [];
  }

  if (!root || typeof root !== "object") return [];
  const document = root as Record<string, unknown>;

  const channel =
    document.rss && typeof document.rss === "object"
      ? (document.rss as Record<string, unknown>).channel
      : undefined;
  const feed = document.feed;

  const nodes =
    channel && typeof channel === "object"
      ? asArray((channel as Record<string, unknown>).item)
      : feed && typeof feed === "object"
        ? asArray((feed as Record<string, unknown>).entry)
        : [];

  const items: ParsedFeedItem[] = [];
  for (const node of nodes) {
    const item = toItem(node, fetchedAt);
    if (item) items.push(item);
  }
  return items;
}
