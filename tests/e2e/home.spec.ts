import { expect, test, type Page } from "@playwright/test";

const slides = (page: Page) => page.locator("#home-slider .tg-slide");

test.describe("hero slider text (spec 003 US1)", () => {
  test("each slide has exactly one button, to its service", async ({ page }) => {
    await page.goto("/");
    const expected = [["Explore HVAC Solutions", "/services/hvac-solutions"], ["Explore Electrical Solutions", "/services/electrical-engineering"], ["Discover Our Services", "/services"]];
    for (let i = 0; i < 3; i++) {
      const links = slides(page).nth(i).locator(".tg-slide__actions a");
      await expect(links).toHaveCount(1);
      await expect(links).toHaveText(expected[i]![0]!);
      await expect(links).toHaveAttribute("href", expected[i]![1]!);
    }
  });

  for (const [w, size] of [[320, 26], [360, 26], [600, 32], [768, 40], [1280, 48], [1920, 48]] as const) {
    test(`headline is ${size}px and at most 2 lines at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      for (let i = 0; i < 3; i++) {
        const m = await slides(page).nth(i).locator(".tg-slide__title").evaluate((h) => {
          const cs = getComputedStyle(h);
          const range = document.createRange();
          range.selectNodeContents(h);
          const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
          return { size: parseFloat(cs.fontSize), lines };
        });
        expect(m.size).toBe(size);
        expect(m.lines).toBeLessThanOrEqual(2);
      }
    });
  }

  test("at 320x640 the first slide's label, headline, line and button are on screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    const s = slides(page).first();
    for (const sel of [".tg-pretitle", ".tg-slide__title", ".tg-slide__lead", ".tg-slide__actions a"]) await expect(s.locator(sel)).toBeInViewport({ ratio: 1 });
  });
});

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
    for (const label of ["Explore HVAC Solutions", "Explore Electrical Solutions", "Discover Our Services"]) { // one button per slide (spec 003)
      const link = page.getByRole("link", { name: label });
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
    }
  });
});

test.describe("hero slider consistency and motion (spec 003 US2)", () => {
  test.skip(({ javaScriptEnabled }) => javaScriptEnabled === false, "needs JavaScript");

  for (const w of [360, 768, 1280]) {
    test(`text block and button sit in the same place on every slide at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      const pos = await slides(page).evaluateAll((ss) =>
        // Layout positions (offsetTop ignores the 8px easing transform on hidden slides).
        ss.map((s) => {
          const body = s.querySelector<HTMLElement>(".tg-slide__body")!;
          return {
            body: body.offsetTop,
            title: body.offsetTop + s.querySelector<HTMLElement>(".tg-slide__title")!.offsetTop,
            button: body.offsetTop + s.querySelector<HTMLElement>(".tg-slide__actions a")!.offsetTop,
          };
        }),
      );
      for (const k of ["body", "title", "button"] as const) {
        const vals = pos.map((p) => p[k]);
        expect(Math.max(...vals) - Math.min(...vals), k).toBeLessThanOrEqual(4);
      }
    });
  }

  test("counter, playing/paused state and progress indicator", async ({ page }) => {
    await page.goto("/");
    const slider = page.locator("#home-slider");
    await expect(slider).toHaveClass(/is-enhanced/);
    const counter = slider.locator("[data-slide-counter]");
    await expect(counter).toHaveText("01 / 03");
    await expect(slider).toHaveAttribute("data-state", "playing");
    const progress = () =>
      slider.locator('.tg-dot[aria-current="true"]').evaluate((d) => {
        const cs = getComputedStyle(d, "::after");
        return { name: cs.animationName, state: cs.animationPlayState };
      });
    expect((await progress()).name).not.toBe("none");
    expect((await progress()).state).toBe("running");
    await slider.getByRole("button", { name: "Next slide" }).click();
    await expect(counter).toHaveText("02 / 03");
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // focus inside the slider pauses it
    await expect(slider).toHaveAttribute("data-state", "playing");
    await slider.getByRole("button", { name: "Pause slideshow" }).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // focus inside the slider pauses it
    await expect(slider).toHaveAttribute("data-state", "paused");
    expect((await progress()).state).toBe("paused");
    await slider.getByRole("button", { name: "Play slideshow" }).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // focus inside the slider pauses it
    await expect(slider).toHaveAttribute("data-state", "playing");
  });

  test("hovering pauses and leaving resumes", async ({ page }) => {
    await page.goto("/");
    const slider = page.locator("#home-slider");
    await expect(slider).toHaveAttribute("data-state", "playing");
    await slider.hover({ position: { x: 50, y: 50 } });
    await expect(slider).toHaveAttribute("data-state", "paused");
    await page.mouse.move(0, 0);
    await expect(slider).toHaveAttribute("data-state", "playing");
  });

  test("autoplay advances the counter", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(0, 0);
    await expect(page.locator("[data-slide-counter]")).toHaveText("02 / 03", { timeout: 9000 });
  });

  test("reduced motion: paused, no progress animation, no text transition", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    const slider = page.locator("#home-slider");
    await expect(slider).toHaveClass(/is-enhanced/);
    await expect(slider).toHaveAttribute("data-state", "paused");
    const r = await slider.evaluate((el) => ({
      progress: getComputedStyle(el.querySelector('.tg-dot[aria-current="true"]')!, "::after").animationName,
      transition: getComputedStyle(el.querySelector(".tg-slide__body")!).transitionDuration,
    }));
    expect(r.progress).toBe("none");
    expect(["0s", "1e-05s"]).toContain(r.transition);
    await ctx.close();
  });
});
