import { expect, test, type Page } from "@playwright/test";
import { mailFor, mailpitEnabled, sql, uniqueIp } from "./helpers";

async function fill(page: Page, email: string) {
  await page.getByLabel("Full Name").fill("Ada Obi");
  await page.getByLabel("Company / Organisation").fill("Test Facilities Ltd");
  await page.getByLabel("Email Address").fill(email);
  await page.getByLabel("Phone Number").fill("+234 802 000 0000");
  await page.getByLabel("Service of Interest").selectOption("mechanical-engineering");
  await page.getByLabel("Project Location").fill("Ikeja");
  await page.getByLabel("Project Description / Message").fill("We need our chilled water pipes backwashed.");
  await page.getByLabel(/I agree to the Privacy Policy/).check();
}

test.describe("contact and enquiry (US1, FR-018–FR-024)", () => {
  test.beforeEach(async ({ page }, info) => uniqueIp(page, info));

  test("contact details are accurate and actionable", async ({ page }) => {
    await page.goto("/contact");
    for (const p of ["+234 802 268 8892", "+234 704 581 8730", "+234 816 579 4990"]) await expect(page.locator("main").getByRole("link", { name: p }).first()).toHaveAttribute("href", `tel:${p.replace(/ /g, "")}`);
    await expect(page.locator("main").getByRole("link", { name: "tardigradeintegrated@gmail.com" }).first()).toHaveAttribute("href", "mailto:tardigradeintegrated@gmail.com");
    await expect(page.locator("main")).toContainText("Adebayo Abisola");
  });

  test("empty submit shows a focused error summary with six errors and keeps typed values", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Project Location").fill("Kept value");
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    const summary = page.locator(".error-summary");
    await expect(summary).toBeVisible();
    await expect(summary.locator("li")).toHaveCount(6);
    if (test.info().project.name !== "no-js") await expect(summary).toBeFocused();
    await expect(page.getByLabel("Email Address")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Project Location")).toHaveValue("Kept value");
  });

  test("valid submission redirects, is stored as new, and notifies the company", async ({ page }) => {
    const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
    await page.goto("/contact");
    await fill(page, email);
    await page.waitForTimeout(3100); // minimum fill time (spam timing check)
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page).toHaveURL(/\/contact\/thank-you$/);
    const rows = await sql<{ status: string; service_of_interest: string; consent_given: boolean; spam_check: string }>("SELECT status, service_of_interest, consent_given, spam_check FROM enquiries WHERE email = $1", [email]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ status: "new", service_of_interest: "mechanical-engineering", consent_given: true });
    if (mailpitEnabled()) {
      const m = await mailFor(email);
      expect(m?.Subject).toBe("New enquiry: Mechanical Engineering – Ada Obi");
      expect(m?.ReplyTo[0]?.Address).toBe(email);
      for (const v of ["Ada Obi", "Test Facilities Ltd", "+234 802 000 0000", "Ikeja", "We need our chilled water pipes backwashed.", "Enquiry id:"]) expect(m?.Text).toContain(v);
    }
  });

  test("double submission stores one enquiry", async ({ page }) => {
    const email = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
    await page.goto("/contact");
    await fill(page, email);
    await page.waitForTimeout(3100);
    // Two submissions of the same rendered form (same one-time token)
    await page.locator("form.form").evaluate((f: HTMLFormElement) => {
      f.requestSubmit();
      f.requestSubmit();
    });
    await expect(page).toHaveURL(/\/contact\/thank-you$/);
    await page.waitForTimeout(500);
    expect(await sql("SELECT 1 FROM enquiries WHERE email = $1", [email])).toHaveLength(1);
  });

  test("?service= pre-selects a valid service; unknown values select nothing", async ({ page }) => {
    await page.goto("/contact?service=hvac-solutions");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("hvac-solutions");
    await page.goto("/contact?service=plumbing");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("");
  });

  test("service select lists the seven services, then General and Other (spec 004)", async ({ page }) => {
    await page.goto("/contact");
    const options = (await page.getByLabel("Service of Interest").locator("option").allTextContents()).map((t) => t.trim()).filter(Boolean);
    expect(options.slice(-9)).toEqual([
      "Electrical Engineering", "Mechanical Engineering", "HVAC", "CCTV & Surveillance", "Smart Home Automations",
      "Renewable Energy", "Maintenance & Consultations", "General Engineering Enquiry", "Other",
    ]);
    await page.goto("/contact?service=solar-energy-systems");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("");
  });

  test("thank-you page is not indexed", async ({ page }) => {
    await page.goto("/contact/thank-you");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
