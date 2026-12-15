import { describe, expect, it } from "vitest";
import {
  canonicalizeUrl,
  isTitleDuplicate,
  titleKey,
} from "./canonicalize";

describe("canonicalizeUrl", () => {
  it("приводит хост к нижнему регистру и убирает hash и трекинг", () => {
    expect(canonicalizeUrl(
        "https://Example.com/posts/1?utm_source=rss&utm_medium=feed&id=1#top",
      )).toBe("https://example.com/posts/1?id=1",);
  });

  it("отклоняет не-https", () => {
    expect(canonicalizeUrl("http://example.com/a")).toBe(null);
  });
});

describe("titleKey", () => {
  it("нормализует регистр и пробелы", () => {
    expect(titleKey("  Hello, World!  ")).toBe("hello world");
  });
});

describe("isTitleDuplicate", () => {
  it("считает дублем публикации в пределах трёх суток", () => {
    const left = new Date("2025-12-15T10:00:00Z");
    const near = new Date("2025-12-17T09:00:00Z");
    const far = new Date("2025-12-19T10:00:01Z");

    expect(isTitleDuplicate(left, near)).toBe(true);
    expect(isTitleDuplicate(left, far)).toBe(false);
  });
});
