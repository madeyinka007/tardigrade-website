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

  describe("seven-service catalogue (spec 004, data-model.md services)", () => {
    const svc = (fm: string) =>
      `---\ntitle: Extra\ncategory: hvac\nshortDescription: S\ncapabilityGroups:\n  - items: [One]\norder: 9\nstatus: published\n${fm}\n---\nBody`;
    const real = (f: string) => readFileSync(`content/services/${f}`, "utf8");
    const withFm = (f: string, from: RegExp, to: string) => real(f).replace(from, to);
    it("a missing service fails naming the slug", () => {
      const { bundle } = loadContent(["content"]);
      bundle.services = bundle.services.filter((s) => s.slug !== "cctv-and-surveillance");
      expect(checkRules(bundle).errors.map((e) => e.message).join("\n")).toMatch(/cctv-and-surveillance/);
    });
    it("an unknown service slug fails", () => {
      expect(run({ "services/plumbing.md": svc("cardSummary: Pipes.\nicon: hvac") }).messages).toMatch(/services must be exactly/);
    });
    it.each([
      ["a 13-word cardSummary", "cardSummary: " + "word ".repeat(13).trim(), /cardSummary must be at most 12 words/],
      ["a two-sentence cardSummary", "cardSummary: One here. Two here.", /cardSummary must be a single sentence/],
      ["a 49-character cardSummary", "cardSummary: " + "abcdefgh ".repeat(5) + "abcd", /cardSummary must be at most 48 characters/],
      ["an icon outside the list", "icon: rocket", /icon/],
    ])("rejects %s", (_n, line, msg) => {
      const key = line.split(":")[0]!;
      const file = withFm("hvac-solutions.md", new RegExp(`^${key}:.*$`, "m"), line);
      expect(run({ "services/hvac-solutions.md": file }).messages).toMatch(msg);
    });
    it("a missing icon fails", () => {
      expect(run({ "services/hvac-solutions.md": withFm("hvac-solutions.md", /^icon:.*\n/m, "") }).messages).toMatch(/icon/);
    });
    it("a duplicate icon fails", () => {
      expect(run({ "services/hvac-solutions.md": withFm("hvac-solutions.md", /^icon:.*$/m, "icon: electrical") }).messages).toMatch(/icon "electrical" is already used/);
    });
    it("copyStatus pending-signoff warns, and fails with --strict", () => {
      expect(run({}).warnings.map((w) => w.message).join("\n")).toMatch(/pending company sign-off/);
      expect(run({}, true).messages).toMatch(/pending company sign-off/);
    });
    it("relatedService must be one of the seven slugs", () => {
      const a = "---\ntitle: A\ncategory: engineering-maintenance\nexcerpt: E\nrelatedService: solar-energy-systems\n---\nBody";
      expect(run({ "articles/a.md": a }).messages).toMatch(/relatedService/);
    });
  });

  describe("home commitments (spec 006, data-model.md Commitment)", () => {
    const base = [
      { title: "Quality", description: "Checks at every stage.", icon: "quality" },
      { title: "Compliance", description: "Follows applicable codes.", icon: "compliance" },
      { title: "Delivery", description: "Handover on agreed dates.", icon: "delivery" },
      { title: "Cost Saving", description: "Lower running costs.", icon: "cost-saving" },
    ];
    const home = (items: Record<string, string>[], status = "") => {
      const real = readFileSync("content/home.yaml", "utf8").replace(/\ncommitmentsCopyStatus:.*$/m, "").replace(/\ncommitments:[\s\S]*$/, "");
      const list = items.map((c) => `  - { title: "${c.title}", description: "${c.description}", icon: ${c.icon} }`).join("\n");
      return `${real.trimEnd()}\n${status}commitments:\n${list}\n`;
    };
    const one = (patch: Record<string, string>) => [{ ...base[0]!, ...patch }, ...base.slice(1)];
    it("accepts four valid commitments", () => {
      expect(run({ "home.yaml": home(base) }).messages).toBe("");
    });
    it("requires exactly four", () => {
      expect(run({ "home.yaml": home(base.slice(0, 3)) }).messages).toMatch(/commitments/);
    });
    it.each([
      ["a 4-word title", { title: "One two three four" }, /title must be at most 3 words/],
      ["a 13-word description", { description: "word ".repeat(13).trim() + "." }, /description must be at most 12 words/],
      ["a two-sentence description", { description: "One here. Two here." }, /description must be a single sentence/],
      ["a 73-character description", { description: "abcdefgh ".repeat(8) + "a" }, /description must be at most 72 characters/],
      ["an icon outside the list", { icon: "rocket" }, /icon/],
    ])("rejects %s", (_n, patch, msg) => {
      expect(run({ "home.yaml": home(one(patch)) }).messages).toMatch(msg);
    });
    it("a duplicate icon fails", () => {
      expect(run({ "home.yaml": home(one({ icon: "delivery" })) }).messages).toMatch(/commitment icon "delivery" is used more than once/);
    });
    it("commitmentsCopyStatus pending-signoff warns, and fails with --strict", () => {
      const f = { "home.yaml": home(base, "commitmentsCopyStatus: pending-signoff\n") };
      expect(run(f).warnings.map((w) => w.message).join("\n")).toMatch(/commitments wording is pending company sign-off/);
      expect(run(f, true).messages).toMatch(/commitments wording is pending company sign-off/);
    });
  });

  describe("testimonials (spec 007, data-model.md Testimonial)", () => {
    const real = { slug: "t-real", quote: "Good work, on time.", personName: "Ada Obi", personRole: "Facility Manager", rating: 5, approvedBy: "Ada Obi, Facility Manager", approvedAt: "2026-12-01" };
    const sample = { slug: "t-sample", sample: true, quote: "Good work.", personName: "Sample Client", personRole: "Manager", rating: 5 };
    const yaml = (items: Record<string, unknown>[]) => items.map((i) => "- " + JSON.stringify(i)).join("\n") + "\n";
    const t = (items: Record<string, unknown>[], strict = false) => run({ "testimonials.yaml": yaml(items) }, strict);
    const withClient = (yamlClients: string, items: Record<string, unknown>[]) => run({ "clients.yaml": yamlClients, "testimonials.yaml": yaml(items) });
    it("accepts an approved testimonial and a sample", () => {
      expect(t([real, sample]).messages).toBe("");
    });
    it("a non-sample needs approvedBy and approvedAt, naming the slug", () => {
      expect(t([{ ...real, approvedBy: undefined }]).messages).toMatch(/testimonial "t-real".*approvedBy and approvedAt/);
      expect(t([{ ...real, approvedAt: undefined }]).messages).toMatch(/testimonial "t-real".*approvedBy and approvedAt/);
    });
    it("rating must be 5", () => {
      expect(t([{ ...real, rating: 4 }]).messages).toMatch(/rating must be 5/);
    });
    it.each([
      ["41 words", { quote: "word ".repeat(41).trim() + "." }, /quote must be at most 40 words/],
      ["201 characters", { quote: "abcdefghij".repeat(20) + "." }, /quote must be at most 200 characters/],
    ])("rejects a quote of %s", (_n, patch, msg) => {
      expect(t([{ ...real, ...patch }]).messages).toMatch(msg);
    });
    it.each([
      ["a client", { client: "fixture-approved-client" }],
      ["a photo", { photo: "x.png" }],
      ["approvedBy", { approvedBy: "Someone" }],
      ["approvedAt", { approvedAt: "2026-12-01" }],
      ["a real-looking name", { personName: "Ada Obi" }],
    ])("a sample with %s fails", (_n, patch) => {
      expect(t([{ ...sample, ...patch }]).messages).toMatch(/sample testimonial "t-sample"/);
    });
    it("client must exist and have an approved name", () => {
      expect(t([{ ...real, client: "nobody" }]).messages).toMatch(/testimonial "t-real".*unknown client "nobody"/);
      expect(withClient("- { slug: hidden-co, name: Hidden Co }", [{ ...real, client: "hidden-co" }]).messages).toMatch(/client "hidden-co" name is not approved/);
    });
    it("photoApproved needs a photo, and the photo must be in media.yaml", () => {
      expect(t([{ ...real, photoApproved: true }]).messages).toMatch(/photoApproved requires photo/);
      expect(t([{ ...real, photo: "missing.png", photoApproved: true }]).messages).toMatch(/"missing.png" is not listed in media.yaml/);
    });
    it("samples warn, and fail with --strict", () => {
      expect(t([sample]).warnings.map((w) => w.message).join("\n")).toMatch(/sample testimonial "t-sample" must be replaced before launch/);
      expect(t([sample], true).messages).toMatch(/sample testimonial "t-sample" must be replaced before launch/);
    });
  });

  it("splits project bodies into sections", () => {
    expect(splitProjectSections("# Overview\nA\n# Scope\nB\n# Execution\nC")).toEqual({ overview: "A", scope: "B", execution: "C", rest: "" });
  });
});
