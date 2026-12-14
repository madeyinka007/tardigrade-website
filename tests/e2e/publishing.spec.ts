import { expect, test } from "@playwright/test";

test.describe("drafts never reach the site (US6-2, FR-031, FR-034)", () => {
  test("draft project and draft articles are absent everywhere and 404 directly", async ({ page, request }) => {
    await page.goto("/projects");
    await expect(page.locator("main")).not.toContainText("Fixture Draft Project");
    const titles = (await page.locator(".project-card__title").allTextContents()).map((t) => t.trim());
    expect(titles).not.toContain("Consultation and Repair"); // real draft pending category confirmation
    expect((await page.goto("/projects/fixture-draft-project"))?.status()).toBe(404);
    expect((await page.goto("/blog/why-preventive-hvac-maintenance-matters"))?.status()).toBe(404);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const s of ["fixture-draft-project", "consultation-and-repair-agbara", "why-preventive-hvac-maintenance-matters", "/contact/thank-you"]) expect(sitemap).not.toContain(s);
    expect(sitemap).toContain("/services/hvac-solutions");
  });
});
