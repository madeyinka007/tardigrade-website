import { expect, test } from "@playwright/test";

test.describe("blog (US5, FR-015–FR-017)", () => {
  test("featured article, category navigation, 9 per page and pagination", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Insights and Perspectives");
    await expect(page.locator(".featured-article")).toContainText("Fixture Article 11");
    // The category pill and "Read Article" keep their natural width instead of stretching across the column (2026-12-22).
    const [pillW, btnW, bodyW] = await page.evaluate(() =>
      [".featured-article .tg-eyebrow", ".featured-article .tg-btn", ".featured-article__body"].map(
        (s) => document.querySelector(s)!.getBoundingClientRect().width,
      ),
    );
    expect(pillW).toBeLessThan(bodyW! * 0.75);
    expect(btnW).toBeLessThan(bodyW! * 0.75);
    await expect(page.locator(".grid .tg-post")).toHaveCount(9);
    await expect(page.locator(".category-nav .tg-tab")).toHaveCount(3); // All + 2 populated categories
    await page.getByRole("navigation", { name: "Pagination" }).getByRole("link", { name: /Next/ }).click();
    await expect(page).toHaveURL(/\/blog\/page\/2$/);
    await expect(page.locator(".grid .tg-post")).toHaveCount(1);
  });

  test("/blog/page/1 redirects to /blog", async ({ page }) => {
    await page.goto("/blog/page/1");
    await expect(page).toHaveURL(/\/blog$/);
  });

  test("article renders rich content, reading time, prev/next, related and CTA", async ({ page }) => {
    await page.goto("/blog/fixture-article-05");
    const [pill, header] = await page.evaluate(() =>
      [".article-header .tg-eyebrow", ".article-header"].map((s) => document.querySelector(s)!.getBoundingClientRect().width),
    );
    expect(pill).toBeLessThan(header! * 0.75); // category pill not stretched (2026-12-22)
    const prose = page.locator(".prose");
    await expect(prose.locator("h2")).toHaveText("A subheading");
    await expect(prose.locator("ul li")).toHaveCount(2);
    await expect(prose.locator("ol li")).toHaveCount(2);
    await expect(prose.locator("blockquote.pullquote")).toBeVisible();
    await expect(prose.locator("table")).toBeVisible();
    await expect(prose.locator("figure figcaption")).toHaveText("Fixture caption");
    await expect(page.locator(".article-header .tg-meta")).toContainText("min read");
    await expect(page.locator(".tg-postnav")).toContainText("Previous");
    await expect(page.locator(".tg-postnav")).toContainText("Next");
    await expect(page.getByRole("heading", { name: "Related Articles" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Discuss Your Project/ })).toHaveAttribute("href", "/contact?service=hvac-solutions");
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join();
    expect(ld).toContain('"@type":"Article"');
  });
});
