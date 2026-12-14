import { expect, test } from "@playwright/test";

test.describe("blog (US5, FR-015–FR-017)", () => {
  test("featured article, category navigation, 9 per page and pagination", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.locator(".featured-article")).toContainText("Fixture Article 11");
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
