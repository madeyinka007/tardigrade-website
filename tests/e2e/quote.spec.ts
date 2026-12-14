import { expect, test, type Page } from "@playwright/test";
import { mailFor, mailpitEnabled, sql, uniqueIp } from "./helpers";

const quote = (page: Page) => page.locator(".site-header").getByRole("link", { name: "Get Quote" });

test.describe('"Get Quote" header CTA (spec 002 US2)', () => {
  test.beforeEach(async ({ page }, info) => uniqueIp(page, info));

  for (const width of [320, 768, 1280]) {
    test(`exactly one visible Get Quote, no Contact Us button, at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await expect(quote(page)).toHaveCount(1);
      await expect(quote(page)).toBeVisible(); // without opening the mobile menu
      await expect(page.locator(".site-header").getByRole("link", { name: "Contact Us" })).toHaveCount(0);
    });
  }

  test("from /about it opens the form with Subject 'Quote request' and other fields empty", async ({ page }) => {
    await page.goto("/about");
    await quote(page).click();
    await expect(page).toHaveURL(/\/contact\?intent=quote$/);
    await expect(page.getByLabel("Subject")).toHaveValue("Quote request");
    await expect(page.getByLabel("Full Name")).toHaveValue("");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("");
  });

  test("from a service page it also pre-selects that service", async ({ page }) => {
    await page.goto("/services/hvac-solutions");
    await quote(page).click();
    await expect(page).toHaveURL(/\/contact\?intent=quote&service=hvac-solutions$/);
    await expect(page.getByLabel("Subject")).toHaveValue("Quote request");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("hvac-solutions");
  });

  test("Contact link and unknown intent leave Subject empty", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByLabel("Subject")).toHaveValue("");
    await page.goto("/contact?intent=other");
    await expect(page.getByLabel("Subject")).toHaveValue("");
  });

  test("a cleared Subject stays cleared after a validation error", async ({ page }) => {
    await page.goto("/contact?intent=quote");
    await page.getByLabel("Subject").fill("");
    await page.getByLabel("Full Name").fill("Ada Obi");
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page.locator(".error-summary")).toBeVisible();
    await expect(page.getByLabel("Subject")).toHaveValue("");
    await expect(page.getByLabel("Full Name")).toHaveValue("Ada Obi");
  });

  test("a quote request is stored and notified with Subject 'Quote request'", async ({ page }) => {
    const email = `quote-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
    await page.goto("/contact?intent=quote");
    await page.getByLabel("Full Name").fill("Ada Obi");
    await page.getByLabel("Email Address").fill(email);
    await page.getByLabel("Phone Number").fill("+234 802 000 0000");
    await page.getByLabel("Service of Interest").selectOption("general");
    await page.getByLabel("Project Description / Message").fill("Please quote for servicing four split units.");
    await page.getByLabel(/I agree to the Privacy Policy/).check();
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page).toHaveURL(/\/contact\/thank-you$/);
    const rows = await sql<{ subject: string }>("SELECT subject FROM enquiries WHERE email = $1", [email]);
    expect(rows).toEqual([{ subject: "Quote request" }]);
    if (mailpitEnabled()) expect((await mailFor(email))?.Text).toContain("Subject: Quote request");
  });

  test("a quote from the CCTV page pre-selects and stores that service (spec 004)", async ({ page }) => {
    const email = `quote-cctv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
    await page.goto("/contact?intent=quote&service=cctv-and-surveillance");
    await expect(page.getByLabel("Service of Interest")).toHaveValue("cctv-and-surveillance");
    await page.getByLabel("Full Name").fill("Ada Obi");
    await page.getByLabel("Email Address").fill(email);
    await page.getByLabel("Phone Number").fill("+234 802 000 0000");
    await page.getByLabel("Project Description / Message").fill("Please quote for CCTV at our warehouse.");
    await page.getByLabel(/I agree to the Privacy Policy/).check();
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page).toHaveURL(/\/contact\/thank-you$/);
    const rows = await sql<{ service_of_interest: string }>("SELECT service_of_interest FROM enquiries WHERE email = $1", [email]);
    expect(rows).toEqual([{ service_of_interest: "cctv-and-surveillance" }]);
  });
});
