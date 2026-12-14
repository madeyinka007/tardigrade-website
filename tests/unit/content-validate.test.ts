import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, splitProjectSections } from "../../scripts/content/load";
import { checkRules } from "../../scripts/content/rules";

/** Builds a fixture root that overlays the real content/ with one file. */
function overlay(files: Record<string, string>) {
  const dir = mkdtempSync(path.join(tmpdir(), "tg-content-"));
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    writeFileSync(path.join(dir, f), body);
  }
  return dir;
}

function run(files: Record<string, string>, strict = false) {
  const { bundle, problems } = loadContent(["content", overlay(files)]);
  const { errors, warnings } = checkRules(bundle, { strict });
  return { messages: [...problems, ...errors].map((p) => p.message).join("\n"), warnings };
}

const project = (fm: string) => `---\ntitle: T\nlocation: Lagos\ncategories: [hvac]\nsummary: S\nsourceNote: test\n${fm}\n---\n`;

describe("content:validate rules (contracts/content-release.md)", () => {
  it("real content passes", () => {
    expect(run({}).messages).toBe("");
  });
  it("completionDate requires completionDateVerified", () => {
    expect(run({ "projects/x.md": project("completionDate: 2024-01-01") }).messages).toMatch(/completionDate may only be set when completionDateVerified is true/);
  });
  it("logoApproved requires nameApproved", () => {
    expect(run({ "clients.yaml": "- { slug: c, name: C, logoApproved: true }" }).messages).toMatch(/logoApproved requires nameApproved/);
  });
  it("published article requires approvedBy and publishedAt", () => {
    const a = "---\ntitle: A\ncategory: engineering-maintenance\nexcerpt: E\nstatus: published\n---\nBody";
    expect(run({ "articles/a.md": a }).messages).toMatch(/requires approvedBy and publishedAt/);
  });
  it("unknown references fail", () => {
    expect(run({ "projects/x.md": project("client: nobody") }).messages).toMatch(/unknown client "nobody"/);
    expect(run({ "projects/y.md": project("featuredMedia: missing.jpg") }).messages).toMatch(/"missing.jpg" is not listed in media.yaml/);
  });
  it("unknown keys and raw HTML fail", () => {
    expect(run({ "projects/x.md": project("budget: 1000000") }).messages).toMatch(/Unrecognized key/);
    expect(run({ "projects/x.md": project("") + "# Overview\n\n<div>html</div>" }).messages).toMatch(/raw HTML is not allowed/);
  });
  it("more than six featured projects fail", () => {
    const files = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`projects/f${i}.md`, project("featuredOnHome: true\nstatus: published")]));
    expect(run(files).messages).toMatch(/maximum is 6/);
  });
  it("media needs alt text unless decorative", () => {
    expect(run({ "media.yaml": "- { key: a.png, source: licensed }" }).messages).toMatch(/alt text is required/);
  });
  it("launch rules warn normally and fail with --strict", () => {
    expect(run({}).warnings.length).toBeGreaterThan(0);
    expect(run({}, true).messages).toMatch(/required before launch/);
  });
  describe("hero slide word limits (spec 003, data-model.md hero_slides)", () => {
    const home = (slide: Record<string, string>) => {
      const base = { eyebrow: "HVAC", headline: "Comfortable Spaces, Reliable HVAC", copy: "We design, install and maintain HVAC for offices, hotels and industry." };
      const s = { ...base, ...slide };
      const one = `  - { eyebrow: "${s.eyebrow}", headline: "${s.headline}", copy: "${s.copy}", primaryCta: { label: Go, href: /services } }`;
      const real = readFileSync("content/home.yaml", "utf8");
      return real.replace(/heroSlides:[\s\S]*?\nintroHeading/, `heroSlides:\n${one}\n${one}\n${one}\nintroHeading`);
    };
    it.each([
      [{ headline: "One two three four five six seven" }, /headline must be at most 6 words/],
      [{ eyebrow: "One two three four" }, /eyebrow must be at most 3 words/],
      [{ copy: "w ".repeat(16).trim() + "." }, /copy must be at most 15 words/],
      [{ copy: "First sentence here. Second sentence here." }, /copy must be a single sentence/],
    ])("rejects %o", (slide, msg) => {
      expect(run({ "home.yaml": home(slide) }).messages).toMatch(msg);
    });
    it("accepts slides without secondaryCta", () => {
      expect(run({ "home.yaml": home({}) }).messages).toBe("");
    });
  });

  it("splits project bodies into sections", () => {
    expect(splitProjectSections("# Overview\nA\n# Scope\nB\n# Execution\nC")).toEqual({ overview: "A", scope: "B", execution: "C", rest: "" });
  });
});
