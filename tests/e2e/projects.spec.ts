import { expect, test } from "@playwright/test";

test.describe("projects (US3, FR-012–FR-014, FR-031, FR-032)", () => {
  test("only populated categories are offered and each filter shows its projects", async ({ page }) => {
    await page.goto("/projects");
    const pills = (await page.locator(".filter-tabs .tg-tab").allTextContents()).map((t) => t.trim());
    expect(pills).toEqual(["All Projects", "Electrical", "Mechanical", "HVAC"]); // owner's service order (spec 004); empty categories hidden
    await page.getByRole("link", { name: "Electrical", exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/category\/electrical$/);
    const titles = await page.locator(".project-card__title").allTextContents();
    expect(titles).toContain("Electrical Installation of Package Units");
    expect(titles).toContain("Electrical and Mechanical Engineering Engagements"); // multi-category (FR-013)
    expect(titles).not.toContain("Dehumidifier Installation");
  });

  test("a stale link to an empty category lands on /projects", async ({ page }) => {
    await page.goto("/projects/category/renewable");
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("the old solar category redirects permanently to renewable (spec 004)", async ({ request }) => {
    const res = await request.get("/projects/category/solar", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/projects\/category\/renewable$/);
  });

  test("every fixture project keeps its category (spec 004 FR-014)", async ({ page }) => {
    await page.goto("/projects/fixture-complete-project");
    await expect(page.locator("main")).toContainText("HVAC");
    await expect(page.locator("main")).toContainText("Electrical");
  });

  test("unapproved client names are hidden; approved ones are shown", async ({ page }) => {
    await page.goto("/projects");
    const main = page.locator("main");
    for (const name of ["Lacasa Hotel", "NICOM", "British American Tobacco", "Central Bank of Nigeria", "Chevron"]) await expect(main).not.toContainText(name);
    await expect(main).toContainText("Fixture Approved Client");
  });

  test("project with sparse data renders no empty sections or completion date", async ({ page }) => {
    await page.goto("/projects/dehumidifier-installation-ibadan");
    for (const h of ["Project Overview", "Project Scope", "Engineering Execution", "Project Gallery"]) await expect(page.getByRole("heading", { name: h })).toHaveCount(0);
    await expect(page.locator(".info-list")).not.toContainText("Completion date");
    await expect(page.locator(".info-list")).not.toContainText("Client");
  });

  test("complete project shows every section, verified date, gallery and service links", async ({ page }) => {
    await page.goto("/projects/fixture-complete-project");
    for (const h of ["Project Overview", "Project Scope", "Engineering Execution", "Project Gallery", "Related Projects"]) await expect(page.getByRole("heading", { name: h })).toBeVisible();
    await expect(page.locator(".info-list")).toContainText("30 June, 2025");
    await expect(page.locator("main").getByRole("link", { name: "HVAC", exact: true })).toHaveAttribute("href", "/services/hvac-solutions");
    await page.locator('section[aria-labelledby="related-title"] .project-card__title a').first().click();
    await expect(page).toHaveURL(/\/projects\/[a-z0-9-]+$/);
  });
});
