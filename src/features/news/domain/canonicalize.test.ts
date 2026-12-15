import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canonicalizeUrl,
  isTitleDuplicate,
  titleKey,
} from "./canonicalize";

describe("canonicalizeUrl", () => {
  it("приводит хост к нижнему регистру и убирает hash и трекинг", () => {
    assert.equal(
      canonicalizeUrl(
        "https://Example.com/posts/1?utm_source=rss&utm_medium=feed&id=1#top",
      ),
      "https://example.com/posts/1?id=1",
    );
  });

  it("отклоняет не-https", () => {
    assert.equal(canonicalizeUrl("http://example.com/a"), null);
  });
});

describe("titleKey", () => {
  it("нормализует регистр и пробелы", () => {
    assert.equal(titleKey("  Hello, World!  "), "hello world");
  });
});

describe("isTitleDuplicate", () => {
  it("считает дублем публикации в пределах трёх суток", () => {
    const left = new Date("2025-12-15T10:00:00Z");
    const near = new Date("2025-12-17T09:00:00Z");
    const far = new Date("2025-12-19T10:00:01Z");

    assert.equal(isTitleDuplicate(left, near), true);
    assert.equal(isTitleDuplicate(left, far), false);
  });
});
