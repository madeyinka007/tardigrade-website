import { defineConfig, devices } from "@playwright/test";

const widths = [360, 768, 1280, 1920];

export default defineConfig({
  testDir: "tests",
  testMatch: ["e2e/**/*.spec.ts", "a11y/**/*.spec.ts"],
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"]] : "list",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3000", trace: "retain-on-failure" },
  projects: [
    ...widths.map((w) => ({ name: w === 1280 ? "chromium" : `chromium-${w}`, use: { ...devices["Desktop Chrome"], viewport: { width: w, height: 900 } } })),
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 900 } } },
    { name: "mobile-webkit", use: { ...devices["iPhone 13"] } },
    // axe needs to run JavaScript in the page, so accessibility scans are excluded here.
    { name: "no-js", testIgnore: /a11y\//, use: { ...devices["Desktop Chrome"], javaScriptEnabled: false } },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: "pnpm start", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 },
});
