import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import matter from "gray-matter";
import { parse as parseYaml } from "yaml";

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
      // Two "Request a Consultation" links now share this destination (sidebar box and CTA band); check the band's.
      await expect(page.locator(".cta-band").getByRole("link", { name: /Request a Consultation/ })).toHaveAttribute("href", `/contact?service=${slug}`);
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

  test("relevant projects sit beneath the capabilities in the main column, two per row on desktop (spec 010 US2)", async ({ page }, info) => {
    await page.goto("/services/hvac-solutions");
    const projects = page.locator(".service-main [data-testid=relevant-projects]");
    await expect(projects).toBeVisible();
    // Directly after the capabilities section inside the main column.
    expect(await page.locator(".service-main > section").evaluateAll((els) => els.map((e) => e.getAttribute("aria-labelledby")))).toEqual(["cap-title", "projects-title"]);
    if (info.project.name === "chromium") {
      const cards = projects.locator(".project-card");
      if ((await cards.count()) >= 2) {
        await page.setViewportSize({ width: 1280, height: 900 });
        const [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
        expect(Math.abs(a!.y - b!.y)).toBeLessThanOrEqual(1);
        await page.setViewportSize({ width: 360, height: 800 });
        const [c, d] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
        expect(d!.y).toBeGreaterThan(c!.y + c!.height - 1);
      }
    }
    const first = projects.locator("a.card-link").first();
    const href = await first.getAttribute("href");
    expect(href).toMatch(/^\/projects\/[a-z0-9-]+$/);
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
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

// Spec 010 (contracts/service-detail-page.md): two-column area with the services sidebar and "Need Help?" box.
const company = parseYaml(readFileSync("content/company.yaml", "utf8")) as { phones: string[]; email: string };
const CARD_TITLES = ["Electrical Engineering", "Mechanical Engineering", "HVAC", "CCTV & Surveillance", "Smart Home Automations", "Renewable Energy", "Maintenance & Consultations"];
/** Viewport height from which the sidebar is sticky (ds-extensions.css `.service-layout`, research.md R4). */
const STICKY_MIN_H = 1000;

test.describe("service detail layout (spec 010)", () => {
  for (const [i, slug] of SLUGS.entries()) {
    test(`/services/${slug}: banner, two-column area, CTA; sidebar marks it current; removed sections absent`, async ({ page }) => {
      await page.goto(`/services/${slug}`);
      // main: banner, (JSON-LD script), the two-column area, then the CTA band; nothing else.
      const kids = await page.locator("main > :not(script)").evaluateAll((els) => els.map((e) => `${e.className} ${e.querySelector(".cta-band") ? "has-cta" : ""}`));
      expect(kids).toHaveLength(3);
      expect(kids[1]).toContain("service-layout");
      expect(kids[2]).toContain("has-cta");
      for (const gone of [/Service overview/i, /How We Plan/i, /Our approach/i, /Why Choose/i, /Frequently Asked/i]) {
        await expect(page.locator("main").getByRole("heading", { name: gone })).toHaveCount(0);
        await expect(page.locator("main .tg-eyebrow").filter({ hasText: gone })).toHaveCount(0);
      }
      const nav = page.getByRole("navigation", { name: "All Services" });
      await expect(nav.getByRole("heading", { name: "All Services" })).toBeVisible();
      const links = nav.getByRole("link");
      expect((await links.allTextContents()).map((t) => t.trim())).toEqual(CARD_TITLES);
      for (const [j, s] of SLUGS.entries()) await expect(links.nth(j)).toHaveAttribute("href", `/services/${s}`);
      await expect(nav.locator("[aria-current=page]")).toHaveCount(1);
      await expect(links.nth(i)).toHaveAttribute("aria-current", "page");
      const help = page.getByRole("region", { name: "Need Help?" });
      for (const ph of company.phones) await expect(help.locator(`a[href="tel:${ph.replace(/[^+0-9]/g, "")}"]`)).toHaveText(ph);
      await expect(help.locator(`a[href="mailto:${company.email}"]`)).toHaveText(company.email);
      await expect(help.getByRole("link", { name: "Request a Consultation" })).toHaveAttribute("href", `/contact?service=${slug}`);
    });
  }

  test("choosing another service in the sidebar opens it, now marked current (also without JS)", async ({ page }) => {
    await page.goto("/services/hvac-solutions");
    await page.getByRole("navigation", { name: "All Services" }).getByRole("link", { name: "Electrical Engineering" }).click();
    await expect(page).toHaveURL(/\/services\/electrical-engineering$/);
    await expect(page.getByRole("navigation", { name: "All Services" }).getByRole("link", { name: "Electrical Engineering" })).toHaveAttribute("aria-current", "page");
  });

  test("the old solar address lands on Renewable Energy, marked current", async ({ page }) => {
    await page.goto("/services/solar-energy-systems");
    await expect(page).toHaveURL(/\/services\/renewable-energy$/);
    await expect(page.getByRole("navigation", { name: "All Services" }).getByRole("link", { name: "Renewable Energy" })).toHaveAttribute("aria-current", "page");
  });

  test("layout: side by side on desktop, sticky only on tall screens, stacked on phones, no overflow", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "geometry measured in chromium");
    const aside = page.locator(".service-aside");
    const main = page.locator(".service-main");
    await page.setViewportSize({ width: 1280, height: STICKY_MIN_H + 50 });
    await page.goto("/services/hvac-solutions");
    const [m, a] = [await main.boundingBox(), await aside.boundingBox()];
    expect(a!.x).toBeGreaterThanOrEqual(m!.x + m!.width);
    expect(Math.abs(a!.y - m!.y)).toBeLessThanOrEqual(1);
    const mainH = m!.height;
    expect(mainH).toBeGreaterThan(a!.height); // otherwise there is nothing to stick through
    const topAt = async () => aside.evaluate((e) => e.getBoundingClientRect().top);
    await aside.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 24));
    const t0 = await topAt();
    await page.evaluate((d) => window.scrollBy(0, d), Math.floor((mainH - a!.height) / 2));
    expect(Math.abs((await topAt()) - t0)).toBeLessThanOrEqual(1);
    // Short laptop screen: scrolls with the page.
    await page.setViewportSize({ width: 1280, height: 720 });
    await aside.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 24));
    const t1 = await topAt();
    await page.evaluate(() => window.scrollBy(0, 200));
    expect(await topAt()).toBeLessThan(t1 - 150);
    // Phone: stacked, main content first.
    await page.setViewportSize({ width: 360, height: 800 });
    const [m2, a2] = [await main.boundingBox(), await aside.boundingBox()];
    expect(a2!.y).toBeGreaterThanOrEqual(m2!.y + m2!.height);
    for (const slug of SLUGS) {
      for (const w of [320, 768, 1280, 1920]) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(`/services/${slug}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${slug} @${w}`).toBeLessThanOrEqual(w);
        const clipped = await page.locator(".service-aside .tg-side-item").evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length);
        expect(clipped, `${slug} @${w}`).toBe(0);
      }
    }
  });
});
