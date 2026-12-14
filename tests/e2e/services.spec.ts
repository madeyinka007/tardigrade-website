import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import matter from "gray-matter";

const SLUGS = ["hvac-solutions", "mechanical-engineering", "electrical-engineering", "solar-energy-systems"];

test.describe("services (US2, FR-003, FR-010, FR-011, FR-033)", () => {
  test("services overview shows four categories, the five-step approach and a consultation CTA", async ({ page }) => {
    await page.goto("/services");
    for (const t of ["HVAC Solutions", "Mechanical Engineering", "Electrical Engineering", "Solar Energy Systems"]) await expect(page.getByRole("heading", { name: t }).first()).toBeVisible();
    await expect(page.locator("main")).toContainText("Testing, Inspection and Commissioning");
    await expect(page.getByRole("link", { name: /Request a Consultation/ })).toBeVisible();
  });

  for (const slug of SLUGS) {
    test(`/services/${slug} lists every capability from the brief and pre-selects the service`, async ({ page }) => {
      const fm = matter(readFileSync(`content/services/${slug}.md`, "utf8")).data as { capabilityGroups: { items: string[] }[]; title: string };
      await page.goto(`/services/${slug}`);
      for (const item of fm.capabilityGroups.flatMap((g) => g.items)) await expect(page.locator("main")).toContainText(item);
      await expect(page.getByRole("heading", { name: `Let's Discuss Your ${fm.title} Requirements.` })).toBeVisible();
      await expect(page.getByRole("link", { name: /Request a Consultation/ })).toHaveAttribute("href", `/contact?service=${slug}`);
    });
  }

  test("relevant projects are shown for HVAC and omitted for solar (no published projects)", async ({ page }) => {
    await page.goto("/services/hvac-solutions");
    await expect(page.getByTestId("relevant-projects")).toBeVisible();
    await page.goto("/services/solar-energy-systems");
    await expect(page.getByTestId("relevant-projects")).toHaveCount(0);
    const text = (await page.locator("main").innerText()).toLowerCase();
    for (const banned of ["solar farm", "battery manufactur", "panel production"]) expect(text).not.toContain(banned);
  });

  test("unknown service slug is 404", async ({ page }) => {
    expect((await page.goto("/services/plumbing"))?.status()).toBe(404);
  });
});
