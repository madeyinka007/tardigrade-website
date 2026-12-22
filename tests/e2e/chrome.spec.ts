import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, NON_HOME_ROUTES } from "./helpers";

test.describe("global chrome (FR-002, FR-004, FR-005, FR-038)", () => {
  test("header and footer are identical across pages", async ({ page }) => {
    const shapes: string[] = [];
    for (const path of ["/", "/about", "/projects", "/contact"]) {
      await page.goto(path);
      const header = await page.locator("header.site-header .tg-nav__links a, header.site-header .header-cta").allTextContents();
      const footer = await page.locator("footer.tg-footer a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      shapes.push(JSON.stringify([header.map((t) => t.trim()), footer]));
    }
    expect(new Set(shapes).size).toBe(1);
  });

  test("primary navigation is exactly the six items in order, with one current item (spec 002 US1)", async ({ page }) => {
    const nav = () => page.locator('nav[aria-label="Primary"] .tg-nav__links > li > a');
    for (const [path, current] of [["/", "Home"], ["/projects/fixture-complete-project", "Projects"], ["/blog/fixture-article-03", "Blog"], ["/contact/thank-you", "Contact"]] as const) {
      await page.goto(path);
      expect((await nav().allTextContents()).map((t) => t.trim())).toEqual(["Home", "About Us", "Services", "Projects", "Blog", "Contact"]);
      const currents = page.locator('nav[aria-label="Primary"] a[aria-current="page"]');
      await expect(currents, path).toHaveCount(1);
      await expect(currents).toHaveText(current);
    }
    const SEVEN = ["Electrical Engineering", "Mechanical Engineering", "HVAC", "CCTV & Surveillance", "Smart Home Automations", "Renewable Energy", "Maintenance & Consultations"]; // spec 004 owner's order
    expect(await page.locator("#services-menu a").allTextContents()).toEqual([...SEVEN, "All Services"]);
    const mobileServices = (await page.locator("[data-mobile-nav] .mobile-nav__panel > ul > li > ul a").allTextContents()).map((t) => t.trim());
    expect(mobileServices).toEqual(SEVEN);
    const footerServices = (await page.locator('footer nav[aria-labelledby="footer-services"] a').allTextContents()).map((t) => t.trim());
    expect(footerServices).toEqual(SEVEN);
    const mobile = (await page.locator("[data-mobile-nav] .mobile-nav__panel > ul > li > a").allTextContents()).map((t) => t.trim());
    expect(mobile).toEqual(["Home", "About Us", "Services", "Projects", "Blog", "Contact"]);
    const quick = (await page.locator('footer nav[aria-labelledby="footer-quick"] a').allTextContents()).map((t) => t.trim());
    expect(quick).toContain("Contact");
    expect(quick).not.toContain("Contact Us");
  });

  test("header does not overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of ["/", "/contact", "/services/hvac-solutions"]) {
      await page.goto(path);
      await expectNoHorizontalScroll(page);
      const box = await page.locator(".site-header .tg-nav").boundingBox();
      expect(box!.width).toBeLessThanOrEqual(320);
    }
  });

  test("footer has address, three tel: links, mailto, Privacy Policy and no social links", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer.tg-footer");
    await expect(footer).toContainText("3/5 Finbarrs Road, Akoka, Bariga, Lagos, Nigeria");
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(3);
    await expect(footer.locator('a[href="mailto:tardigradeintegrated@gmail.com"]')).toHaveCount(1);
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
    await expect(page.locator('a[href*="facebook"], a[href*="twitter"], a[href*="x.com"], a[href*="instagram"], a[href*="linkedin"]')).toHaveCount(0);
  });

  test("every non-home route has breadcrumbs with matching BreadcrumbList JSON-LD", async ({ page }) => {
    for (const path of NON_HOME_ROUTES) {
      await page.goto(path);
      await expect(page.getByTestId("breadcrumbs").first(), path).toBeVisible();
      const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(ld.some((t) => t.includes('"BreadcrumbList"')), path).toBe(true);
      await expect(page.locator("h1"), path).toHaveCount(1);
    }
  });

  test("services menu opens with keyboard and Escape returns focus", async ({ page }, info) => {
    test.skip(info.project.name === "no-js" || (page.viewportSize()?.width ?? 0) < 1024, "desktop with JS only");
    await page.goto("/");
    const btn = page.getByRole("button", { name: "Show services" });
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#services-menu").getByRole("link", { name: "HVAC", exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(btn).toBeFocused();
  });

  test("mobile navigation works, with or without JavaScript", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1280) >= 1024 && test.info().project.name !== "no-js", "mobile widths and no-js");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await page.getByLabel("Menu").click();
    await page.locator(".mobile-nav__panel").getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("no horizontal scrolling at this viewport", async ({ page }) => {
    for (const path of ["/", "/services/hvac-solutions", "/projects/fixture-complete-project", "/blog/fixture-article-01", "/contact"]) {
      await page.goto(path);
      await expectNoHorizontalScroll(page);
    }
  });

  test("back-to-top disc appears after scrolling and returns to the top on every long page (2026-12-21)", async ({
    page,
  }, info) => {
    test.skip(info.project.name === "no-js", "needs JavaScript");
    for (const path of ["/", "/about", "/services", "/projects", "/blog", "/contact"]) {
      await page.goto(path);
      const btn = page.getByRole("link", { name: "Back to top" });
      await expect(btn).toBeHidden();
      await page.evaluate(() =>
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
      );
      await expect(btn).toBeVisible();
      await btn.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(page.locator("main")).toBeFocused();
      await expect(btn).toBeHidden();
    }
  });
});
