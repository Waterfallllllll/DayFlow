import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import { parseFeedXml, stripHtml } from "./parse-feed";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

describe("stripHtml", () => {
  it("убирает теги и оставляет текст", () => {
    expect(stripHtml("<p>Short <em>summary</em> text.</p>")).toBe("Short summary text.");
  });
});

describe("parseFeedXml", () => {
  it("читает RSS: заголовок, ссылку без utm, дату и обрезку HTML", () => {
    const xml = readFileSync(join(fixtures, "sample-rss.xml"), "utf8");
    const items = parseFeedXml(xml);

    expect(items.length).toBe(2);
    expect(items[0]?.title).toBe("First story with HTML");
    expect(items[0]?.canonicalUrl).toBe("https://example.com/posts/1?id=1",);
    expect(items[0]?.summary).toBe("Short summary text.");
    expect(items[0]?.externalGuid).toBe("https://example.com/posts/1");
    expect(items[0]?.publishedAt.toISOString()).toBe("2025-12-15T10:00:00.000Z");
    expect(items[1]?.externalGuid).toBe("guid-second");
    expect(items[1]?.canonicalUrl).toBe("https://example.com/posts/2");
  });

  it("читает Atom: alternate link, published и content как summary", () => {
    const xml = readFileSync(join(fixtures, "sample-atom.xml"), "utf8");
    const items = parseFeedXml(xml);

    expect(items.length).toBe(2);
    expect(items[0]?.title).toBe("Atom & entry");
    expect(items[0]?.canonicalUrl).toBe("https://example.com/atom/1");
    expect(items[0]?.summary).toBe("Atom summary");
    expect(items[0]?.externalGuid).toBe("urn:uuid:11111111-1111-1111-1111-111111111111",);
    expect(items[0]?.publishedAt.toISOString()).toBe("2025-12-13T08:15:00.000Z");
    expect(items[1]?.summary).toBe("Content used when summary is missing");
    expect(items[1]?.publishedAt.toISOString()).toBe("2025-12-12T18:00:00.000Z");
  });
});
