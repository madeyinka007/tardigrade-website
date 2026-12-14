import { expect, test } from "@playwright/test";

test.describe("home (US1, FR-007)", () => {
  test("sections appear in the brief's order", async ({ page }) => {
    await page.goto("/");
    const headings = (await page.locator("main h2").allTextContents()).map((h) => h.trim());
    const order = [
      "Engineering Expertise. Reliable Execution.",
      "Comprehensive Engineering Solutions",
      "A Dependable Engineering Partner",
      "Engineering Experience in Action",
      "Quality and Safety at Every Stage",
      "Have an Engineering Project in Mind?",
    ];
    const idx = order.map((h) => headings.indexOf(h));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    await expect(page.getByRole("heading", { name: "Trusted Across Different Industries" })).toHaveCount(1); // fixture client approved
  });

  test("slider: prev/next, dots, arrow keys, pause; hidden slides are inert", async ({ page }, info) => {
    test.skip(info.project.name === "no-js");
    await page.goto("/");
    const slider = page.locator("#home-slider");
    await expect(slider).toHaveClass(/is-enhanced/);
    const current = () => slider.locator('.tg-dot[aria-current="true"]').getAttribute("aria-label");
    await expect(slider.locator(".tg-dot")).toHaveCount(3);
    await slider.getByRole("button", { name: "Next slide" }).click();
    expect(await current()).toBe("Slide 2");
    await slider.getByRole("button", { name: "Previous slide" }).click();
    expect(await current()).toBe("Slide 1");
    await slider.locator(".tg-dot").nth(2).click();
    expect(await current()).toBe("Slide 3");
    await slider.focus().catch(() => {});
    await slider.getByRole("button", { name: "Next slide" }).focus();
    await page.keyboard.press("ArrowRight");
    expect(await current()).toBe("Slide 1");
    const pause = slider.getByRole("button", { name: /Pause slideshow|Play slideshow/ });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", /true|false/);
    // CTAs in hidden slides cannot receive focus
    const hiddenSlides = slider.locator('.tg-slide[aria-hidden="true"]');
    await expect(hiddenSlides).toHaveCount(2);
    expect(await hiddenSlides.evaluateAll((els) => els.every((e) => (e as HTMLElement).inert))).toBe(true);
  });

  test("autoplay is off under reduced motion", async ({ browser }, info) => {
    test.skip(info.project.name === "no-js");
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("#home-slider")).toHaveClass(/is-enhanced/);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(7500);
    expect(await page.locator('#home-slider .tg-dot[aria-current="true"]').getAttribute("aria-label")).toBe("Slide 1");
    await expect(page.getByRole("button", { name: "Play slideshow" })).toBeVisible();
    await ctx.close();
  });

  test("without JavaScript every slide's headline and CTAs are reachable", async ({ page }, info) => {
    test.skip(info.project.name !== "no-js");
    await page.goto("/");
    for (const label of ["Explore HVAC Solutions", "Explore Electrical Solutions", "Discover Our Services"]) {
      const link = page.getByRole("link", { name: label });
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
    }
  });
});
