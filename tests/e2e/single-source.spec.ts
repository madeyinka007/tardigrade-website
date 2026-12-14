import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import YAML from "yaml";

/** FR-029: phones come from company.yaml once and appear identically everywhere they are shown. */
test("contact details are consistent with content/company.yaml on every page and in JSON-LD", async ({ page }) => {
  const company = YAML.parse(readFileSync("content/company.yaml", "utf8")) as { phones: string[]; email: string };
  for (const path of ["/", "/contact", "/about"]) {
    await page.goto(path);
    const tels = await page.locator('a[href^="tel:"]').evaluateAll((as) => [...new Set(as.map((a) => a.textContent?.trim()).filter((t) => t?.startsWith("+")))]);
    for (const t of tels) expect(company.phones).toContain(t);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join();
    for (const p of company.phones) expect(ld).toContain(p);
    expect(ld).toContain(company.email);
  }
});
