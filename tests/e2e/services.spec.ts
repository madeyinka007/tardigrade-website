import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import matter from "gray-matter";

const SLUGS = [
  "electrical-engineering", "mechanical-engineering", "hvac-solutions", "cctv-and-surveillance",
  "smart-home-automations", "renewable-energy", "maintenance-and-consultations",
];

test.describe("services (US2, FR-003, FR-010, FR-011, FR-033)", () => {
  // Spec 009 (contracts/services-page.md): banner, "What we do" heading with the seven cards, CTA.
  test("services overview: banner, the seven cards (no label, heading or intro text), then the CTA only", async ({ page }) => {
    await page.goto("/services");
    const titles = (await page.locator("main .tg-service__title").allTextContents()).map((t) => t.trim());
    expect(titles).toEqual(["Electrical Engineering", "Mechanical Engineering", "HVAC", "CCTV & Surveillance", "Smart Home Automations", "Renewable Energy", "Maintenance & Consultations"]);
    const cardsSection = page.getByRole("region", { name: "Our services" });
    await expect(cardsSection.locator(".tg-head, .tg-eyebrow")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("What we do");
    await expect(page.getByRole("heading", { name: "Engineering Services for Modern Infrastructure" })).toHaveCount(0);
    // Heading order: the banner h1, then the seven card titles as h2.
    expect(await cardsSection.locator("h2").count()).toBe(7);
    // main: hero, the cards section and the CTA band; nothing else.
    expect(await page.locator("main > *").count()).toBe(3);
    await expect(page.locator("main").getByRole("link", { name: /Learn More/ })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "From Technical Planning to Project Delivery" })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("Testing, Inspection and Commissioning");
    const cards = page.locator("main .tg-service a.card-link");
    for (const [i, slug] of SLUGS.entries()) await expect(cards.nth(i)).toHaveAttribute("href", `/services/${slug}`);
    await expect(page.getByRole("link", { name: /Request a Consultation/ })).toHaveAttribute("href", "/contact");
  });

  test("services overview is under half its old height (chromium baseline 8,441px, now ~3,562px) and never overflows", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "baseline measured in chromium");
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/services");
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(Math.floor(8441 * 0.45));
    for (const w of [320, 768, 1920]) {
      await page.setViewportSize({ width: w, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    }
  });

  for (const slug of SLUGS) {
    test(`/services/${slug} lists every capability from the brief and pre-selects the service`, async ({ page }) => {
      const fm = matter(readFileSync(`content/services/${slug}.md`, "utf8")).data as { capabilityGroups: { items: string[] }[]; title: string };
      await page.goto(`/services/${slug}`);
      for (const item of fm.capabilityGroups.flatMap((g) => g.items)) await expect(page.locator("main")).toContainText(item);
      await expect(page.getByRole("heading", { name: `Let's Discuss Your ${fm.title} Requirements.` })).toBeVisible();
      await expect(page.getByRole("link", { name: /Request a Consultation/ })).toHaveAttribute("href", `/contact?service=${slug}`);
    });
  }

  test("relevant projects are shown for HVAC and omitted where none exist; no unsupported solar claims", async ({ page }) => {
    await page.goto("/services/hvac-solutions");
    await expect(page.getByTestId("relevant-projects")).toBeVisible();
    for (const slug of ["renewable-energy", "cctv-and-surveillance", "smart-home-automations", "maintenance-and-consultations"]) {
      await page.goto(`/services/${slug}`);
      await expect(page.getByTestId("relevant-projects")).toHaveCount(0);
      await expect(page.getByRole("heading", { name: /Frequently Asked|FAQ/i })).toHaveCount(0); // no generated FAQs (constitution I)
    }
    await page.goto("/services/renewable-energy");
    const text = (await page.locator("main").innerText()).toLowerCase();
    for (const banned of ["solar farm", "battery", "panel production", "photovoltaic", " pv "]) expect(text).not.toContain(banned);
  });

  test("the old solar page redirects permanently to Renewable Energy", async ({ request }) => {
    const res = await request.get("/services/solar-energy-systems", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/services\/renewable-energy$/);
  });

  test("sitemap lists the seven service pages and not the old slug", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const slug of SLUGS) expect(xml).toContain(`/services/${slug}</loc>`);
    expect(xml).not.toContain("solar-energy-systems");
  });

  test("unknown service slug is 404", async ({ page }) => {
    expect((await page.goto("/services/plumbing"))?.status()).toBe(404);
  });
});
