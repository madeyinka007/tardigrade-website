import { expect, test } from "@playwright/test";

test.describe("about (US4)", () => {
  test("all sections, company-at-a-glance facts and the six values", async ({ page }) => {
    await page.goto("/about");
    for (const h of ["About Tardigrade Integrated Technology", "Who We Are", "Our Vision", "Our Mission", "Our Core Values", "Our Commitment to Health, Safety and Quality", "Let's Build Something That Works."])
      await expect(page.getByRole("heading", { name: h })).toBeVisible();
    for (const f of ["2015", "Engineering and Technical Contracting", "HVAC, Mechanical, Electrical and Solar Systems", "Lagos, Nigeria", "Nigeria and project-dependent international engagements"])
      await expect(page.locator(".glance")).toContainText(f);
    await expect(page.locator(".numbered > li")).toHaveCount(6);
  });

  test("home 'Learn About Our Standards' lands on the HSE section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Learn About Our Standards/ }).click();
    await expect(page).toHaveURL(/\/about#standards$/);
    await expect(page.locator("#standards")).toBeInViewport();
  });
});
