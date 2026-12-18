import { expect, test } from "@playwright/test";

test.describe("blog (US5, FR-015–FR-017)", () => {
  test("no featured article; every article in the grid, newest first; category navigation, 9 per page and pagination", async ({ page }) => {
    await page.goto("/blog");
    // The large featured card was removed at the owner's request (2026-12-17); its article is the first card.
    await expect(page.locator(".featured-article")).toHaveCount(0);
    await expect(page.locator(".grid .tg-post").first()).toContainText("Fixture Article 11");
    await expect(page.locator(".grid .tg-post")).toHaveCount(9);
    await expect(page.locator(".category-nav .tg-tab")).toHaveCount(3); // All + 2 populated categories
    await page.getByRole("navigation", { name: "Pagination" }).getByRole("link", { name: /Next/ }).click();
    await expect(page).toHaveURL(/\/blog\/page\/2$/);
    await expect(page.locator(".grid .tg-post")).toHaveCount(2); // 11 fixture articles: 9 + 2
  });

  test("/blog/page/1 redirects to /blog", async ({ page }) => {
    await page.goto("/blog/page/1");
    await expect(page).toHaveURL(/\/blog$/);
  });

  test("article renders rich content, reading time, prev/next, related and CTA", async ({ page }) => {
    await page.goto("/blog/fixture-article-05");
    const prose = page.locator(".prose");
    await expect(prose.locator("h2")).toHaveText("A subheading");
    await expect(prose.locator("ul li")).toHaveCount(2);
    await expect(prose.locator("ol li")).toHaveCount(2);
    await expect(prose.locator("blockquote.pullquote")).toBeVisible();
    await expect(prose.locator("table")).toBeVisible();
    await expect(prose.locator("figure figcaption")).toHaveText("Fixture caption");
    await expect(page.locator(".page-hero--article .tg-meta")).toContainText("min read");
    await expect(page.locator(".tg-postnav")).toContainText("Previous");
    await expect(page.locator(".tg-postnav")).toContainText("Next");
    await expect(page.getByRole("heading", { name: "Related Articles" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Discuss Your Project/ })).toHaveAttribute("href", "/contact?service=hvac-solutions");
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join();
    expect(ld).toContain('"@type":"Article"');
  });
});

test.describe("article page layout (redesign 2026-12-18)", () => {
  test("banner with category, title and meta; body beside categories, recent articles and help box", async ({ page }) => {
    await page.goto("/blog/fixture-article-05");
    const hero = page.locator(".page-hero--article");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Fixture Article 05");
    await expect(hero.locator(".tg-pretitle")).toHaveText(/Engineering Maintenance/i);
    await expect(page.getByRole("article", { name: "Fixture Article 05" })).toContainText("Fixture body for article 5");
    const cats = page.getByRole("navigation", { name: "Categories" });
    await expect(cats.getByRole("link")).toHaveCount(2);
    await expect(cats.locator(".is-current")).toHaveText(/Engineering Maintenance/);
    const recent = page.getByRole("region", { name: "Recent Articles" }).getByRole("link");
    await expect(recent).toHaveCount(3);
    expect(await recent.allTextContents()).not.toContain("Fixture Article 05");
    await expect(page.getByRole("region", { name: "Need Help?" }).getByRole("link", { name: "Request a Consultation" })).toHaveAttribute("href", "/contact?service=hvac-solutions");
  });

  test("no horizontal overflow; stacked on phones with the body first", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "geometry measured in chromium");
    for (const w of [320, 768, 1280, 1920]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/blog/fixture-article-05");
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `@${w}`).toBeLessThanOrEqual(w);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    const [m, a] = [await page.locator(".article-main").boundingBox(), await page.locator(".article-layout .service-aside").boundingBox()];
    expect(a!.y).toBeGreaterThanOrEqual(m!.y + m!.height);
  });
});
