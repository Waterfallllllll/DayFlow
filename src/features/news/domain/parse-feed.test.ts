import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { parseFeedXml, stripHtml } from "./parse-feed";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

describe("stripHtml", () => {
  it("убирает теги и оставляет текст", () => {
    assert.equal(stripHtml("<p>Short <em>summary</em> text.</p>"), "Short summary text.");
  });
});

describe("parseFeedXml", () => {
  it("читает RSS: заголовок, ссылку без utm, дату и обрезку HTML", () => {
    const xml = readFileSync(join(fixtures, "sample-rss.xml"), "utf8");
    const items = parseFeedXml(xml);

    assert.equal(items.length, 2);
    assert.equal(items[0]?.title, "First story with HTML");
    assert.equal(
      items[0]?.canonicalUrl,
      "https://example.com/posts/1?id=1",
    );
    assert.equal(items[0]?.summary, "Short summary text.");
    assert.equal(items[0]?.externalGuid, "https://example.com/posts/1");
    assert.equal(items[0]?.publishedAt.toISOString(), "2025-12-15T10:00:00.000Z");
    assert.equal(items[1]?.externalGuid, "guid-second");
    assert.equal(items[1]?.canonicalUrl, "https://example.com/posts/2");
  });

  it("читает Atom: alternate link, published и content как summary", () => {
    const xml = readFileSync(join(fixtures, "sample-atom.xml"), "utf8");
    const items = parseFeedXml(xml);

    assert.equal(items.length, 2);
    assert.equal(items[0]?.title, "Atom & entry");
    assert.equal(items[0]?.canonicalUrl, "https://example.com/atom/1");
    assert.equal(items[0]?.summary, "Atom summary");
    assert.equal(
      items[0]?.externalGuid,
      "urn:uuid:11111111-1111-1111-1111-111111111111",
    );
    assert.equal(items[0]?.publishedAt.toISOString(), "2025-12-13T08:15:00.000Z");
    assert.equal(items[1]?.summary, "Content used when summary is missing");
    assert.equal(items[1]?.publishedAt.toISOString(), "2025-12-12T18:00:00.000Z");
  });
});
