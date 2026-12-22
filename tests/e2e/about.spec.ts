import { expect, type Locator, test } from "@playwright/test";

test.describe("about (US4)", () => {
  test("all sections, company-at-a-glance facts and the six values", async ({ page }) => {
    await page.goto("/about");
    for (const h of ["About Us", "Who We Are", "Our Core Values", "Our Commitment to Health, Safety and Quality"])
      await expect(page.getByRole("heading", { name: h })).toBeVisible();
    // Closing CTA removed at the owner's request (2026-12-21).
    await expect(page.locator("main .cta-band")).toHaveCount(0);
    // Company figures (2026-12-21) come from published content: years since 2015, services, project case studies.
    const figures = page.locator(".about-stats__figures");
    await expect(figures.locator("dt")).toHaveText(["Years in operation", "Engineering services", "Project case studies"]);
    await expect(figures.locator("dd")).toHaveText([String(new Date().getFullYear() - 2015), "7", /^\d+$/]);
    await expect(page.locator(".about-stats")).toContainText("Lagos, Nigeria");
    await expect(page.locator(".about-values > li")).toHaveCount(6);
    await expect(page.locator(".about-values-card h3").first()).toHaveText("Safety as a Standard");
    await expect(page.locator(".about-values-card a")).toHaveCount(0);
    // Revamp 2026-12-20: "Who We Are" photo (placeholder until supplied) with the founding-year badge.
    await expect(page.locator(".about-story .tg-badge-stat")).toContainText("2015");
    await expect(page.locator("#about-tabs-panel-history")).toContainText("expanded its engineering capabilities");
    await expect(page.locator("#about-tabs-panel-vision")).toContainText("To be a leading provider");
    await expect(page.locator("#about-tabs-panel-mission")).toContainText("exceptional after-sales support");
    await expect(page.locator("#about-tabs-panel-objectives li")).toHaveCount(3);
    await expect(page.locator("#about-tabs-panel-objectives")).toContainText("quality improvement is ongoing");
    await expect(page.getByRole("link", { name: "Explore Our Services" }).first()).toHaveAttribute("href", "/services");
  });

  test("History / Vision / Mission tabs", async ({ page }, info) => {
    await page.goto("/about");
    const [history, vision, mission, objectives] = ["history", "vision", "mission", "objectives"].map((id) => page.locator(`#about-tabs-panel-${id}`)) as [Locator, Locator, Locator, Locator];
    if (info.project.name === "no-js") {
      // Without JavaScript every panel shows under its own heading and the tab buttons stay hidden.
      for (const h of ["Our History", "Our Vision", "Our Mission", "Our Objectives"]) await expect(page.getByRole("heading", { name: h })).toBeVisible();
      for (const p of [history, vision, mission, objectives]) await expect(p).toBeVisible();
      await expect(page.locator("[data-tablist]")).toBeHidden();
      return;
    }
    const tab = (name: string) => page.getByRole("tab", { name });
    await expect(page.getByRole("tablist")).toBeVisible();
    await expect(tab("Our History")).toHaveAttribute("aria-selected", "true");
    await expect(history).toBeVisible();
    await expect(vision).toBeHidden();
    await tab("Our Vision").click();
    await expect(tab("Our Vision")).toHaveAttribute("aria-selected", "true");
    await expect(vision).toBeVisible();
    await expect(history).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(tab("Our Mission")).toBeFocused();
    await expect(mission).toBeVisible();
    await page.keyboard.press("End");
    await expect(tab("Our Objectives")).toBeFocused();
    await expect(objectives).toBeVisible();
    await expect(mission).toBeHidden();
    await page.keyboard.press("Home");
    await expect(tab("Our History")).toBeFocused();
    await expect(history).toBeVisible();
  });

  test("approved client logos sit between the core values and the HSE section (2026-12-21)", async ({ page }) => {
    await page.goto("/");
    const homeClients = await page.locator(".clients-section .logo-grid > li:not([aria-hidden])").count();
    await page.goto("/about");
    const grid = page.locator(".about-clients .logo-grid");
    await expect(grid.locator("> li:not([aria-hidden])")).toHaveCount(homeClients);
    const order = await page.locator("main > section").evaluateAll((els) => els.map((e) => e.className));
    const at = (cls: string) => order.findIndex((c) => c.includes(cls));
    expect(at("about-values-band")).toBeLessThan(at("about-clients"));
    await expect(page.locator(".about-clients + section#standards")).toHaveCount(1);
  });

  test("no horizontal overflow at 320, 768, 1280 and 1920px", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "geometry measured in chromium");
    for (const w of [320, 768, 1280, 1920]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/about");
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `@${w}`).toBeLessThanOrEqual(w);
    }
  });

  test("/about#standards lands on the HSE section", async ({ page }) => {
    await page.goto("/about#standards");
    await expect(page.locator("#standards")).toBeInViewport();
  });

  test("home no longer links to the standards (quality section removed at the owner's request, 2026-12-14)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Learn About Our Standards/ })).toHaveCount(0);
  });
});
