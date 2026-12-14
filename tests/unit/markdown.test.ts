import { describe, expect, it } from "vitest";
import { mediaKeysIn, renderMarkdown, validateMarkdown } from "@/lib/content/markdown";
import { readingTime } from "@/lib/content/reading-time";

describe("restricted Markdown", () => {
  it("renders allowed constructs", async () => {
    const html = await renderMarkdown("## Title\n\n- a\n- b\n\n> quote\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n[link](/services)");
    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain("<ul>");
    expect(html).toContain('<blockquote class="pullquote">');
    expect(html).toContain("<table>");
    expect(html).toContain('<a href="/services">link</a>');
  });
  it("drops raw HTML and scripts", async () => {
    const html = await renderMarkdown("Hello <script>alert(1)</script> <b>x</b>");
    expect(html).not.toContain("<script");
    expect(validateMarkdown("Hello <b>x</b>")).toContain("raw HTML is not allowed");
  });
  it("rejects h1, h5 and non-media images", () => {
    expect(validateMarkdown("# Top")).toContain("heading level 1 (use ## to ####)");
    expect(validateMarkdown("##### Deep")).toContain("heading level 5 (use ## to ####)");
    expect(validateMarkdown("![x](https://example.com/a.png)")[0]).toMatch(/must reference media:/);
  });
  it("resolves media: images into captioned figures", async () => {
    const html = await renderMarkdown('![Plant](media:a.png "Chiller plant")', (k) => (k === "a.png" ? { src: "/local-media/a.png", alt: "Plant room", width: 10, height: 5 } : undefined));
    expect(html).toContain('<figure class="prose-figure"><img src="/local-media/a.png" alt="Plant room" width="10" height="5" loading="lazy" decoding="async"><figcaption>Chiller plant</figcaption></figure>');
    expect(mediaKeysIn('![a](media:x.png) ![b](media:y.jpg "t")')).toEqual(["x.png", "y.jpg"]);
  });
});

describe("readingTime (FR-017)", () => {
  it("is ~200 wpm with a 1-minute minimum", () => {
    expect(readingTime("word ".repeat(1000))).toBe(5);
    expect(readingTime("short")).toBe(1);
  });
});
