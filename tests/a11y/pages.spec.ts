import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/about", "/services", "/services/hvac-solutions", "/services/cctv-and-surveillance", "/services/smart-home-automations",
  "/services/renewable-energy", "/services/maintenance-and-consultations", "/projects", "/projects/category/hvac", "/projects/fixture-complete-project",
  "/blog", "/blog/category/engineering-maintenance", "/blog/fixture-article-03", "/contact", "/contact?intent=quote", "/contact/thank-you", "/privacy-policy", "/no-such-page",
];

for (const path of PAGES) {
  test(`axe: ${path} has no serious or critical issues (WCAG 2.2 AA)`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")})`)).toEqual([]);
  });
}

test("contact form errors are accessible", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send Enquiry" }).click();
  await expect(page.locator(".error-summary")).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("home services band: no serious issues with a card focused (spec 004)", async ({ page }) => {
  await page.goto("/");
  await page.locator(".services-band .tg-shot a.card-link").nth(1).focus();
  const results = await new AxeBuilder({ page }).include(".services-band").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("home projects showcase: no serious issues with a tile focused (spec 005)", async ({ page }) => {
  await page.goto("/");
  await page.locator(".projects-showcase .tg-tile").nth(2).focus();
  const results = await new AxeBuilder({ page }).include(".projects-showcase").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("home projects showcase on a touch screen (captions visible): no serious issues (spec 005)", async ({ browser }) => {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto("/");
  const results = await new AxeBuilder({ page }).include(".projects-showcase").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  await ctx.close();
});

for (const w of [1280, 360]) {
  test(`home clients section at ${w}px: no serious issues (spec 006)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    await page.locator("#clients-section").scrollIntoViewIfNeeded();
    const results = await new AxeBuilder({ page }).include(".clients-section").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

for (const w of [1280, 360]) {
  test(`home client logo grid with 7 fixture clients at ${w}px: no serious issues (spec 006)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    await expect(page.locator(".logo-grid > li:not(.logo-grid__fill)")).toHaveCount(7);
    await page.locator(".logo-grid").scrollIntoViewIfNeeded();
    const results = await new AxeBuilder({ page }).include(".logo-grid").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

for (const w of [1280, 360]) {
  test(`home testimonials at ${w}px: no serious issues (spec 007)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    await page.locator("#testimonials").scrollIntoViewIfNeeded();
    const results = await new AxeBuilder({ page }).include(".testimonials").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

for (const w of [1280, 360]) {
  test(`home latest articles at ${w}px with a card focused: no serious issues (spec 008)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    await page.locator("#latest-articles .card-link").first().focus();
    const results = await new AxeBuilder({ page }).include(".latest-articles").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

for (const w of [1280, 360]) {
  test(`service page sidebar at ${w}px with a link focused: no serious issues (spec 010)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 1000 });
    await page.goto("/services/hvac-solutions");
    await page.locator(".service-aside .tg-side-item").nth(1).focus();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}
