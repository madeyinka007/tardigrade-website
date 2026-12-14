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

// ---------------------------------------------------------------------------------------------
// Spec 004: home services carousel (contracts/services-carousel.md)
const SERVICES = [
  ["Electrical Engineering", "/services/electrical-engineering"],
  ["Mechanical Engineering", "/services/mechanical-engineering"],
  ["HVAC", "/services/hvac-solutions"],
  ["CCTV & Surveillance", "/services/cctv-and-surveillance"],
  ["Smart Home Automations", "/services/smart-home-automations"],
  ["Renewable Energy", "/services/renewable-energy"],
  ["Maintenance & Consultations", "/services/maintenance-and-consultations"],
] as const;
const band = (page: Page) => page.locator("section.services-band");
const cardLinks = (page: Page) => band(page).locator(".tg-shot a.card-link");

/** Number of cards whose box lies fully inside the carousel viewport. */
async function fullyVisibleCards(page: Page) {
  return band(page).locator(".tg-carousel__viewport").evaluate((vp) => {
    const r = vp.getBoundingClientRect();
    return [...vp.querySelectorAll(".tg-shot")].filter((c) => {
      const b = c.getBoundingClientRect();
      return b.left >= r.left - 1 && b.right <= r.right + 1;
    }).length;
  });
}
async function partlyVisibleCards(page: Page) {
  return band(page).locator(".tg-carousel__viewport").evaluate((vp) => {
    const r = vp.getBoundingClientRect();
    return [...vp.querySelectorAll(".tg-shot")].filter((c) => {
      const b = c.getBoundingClientRect();
      return b.right > r.left + 1 && b.left < r.right - 1;
    }).length;
  });
}

test.describe("home services carousel (spec 004 US1)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("label, heading, seven linked cards in the owner's order and View All Services", async ({ page }) => {
    await page.goto("/");
    const section = band(page);
    await expect(section).toHaveAttribute("aria-labelledby", "services-title");
    await expect(section.locator("#services-title")).toHaveText("Comprehensive Engineering Solutions");
    await expect(section.locator(".tg-pretitle")).toHaveText(/Our Services/i);
    expect((await cardLinks(page).allTextContents()).map((t) => t.trim())).toEqual(SERVICES.map(([n]) => n));
    for (const [i, [, href]] of SERVICES.entries()) await expect(cardLinks(page).nth(i)).toHaveAttribute("href", href);
    await expect(section.getByRole("link", { name: "View All Services" })).toHaveAttribute("href", "/services");
  });

  test("desktop: three cards, Next steps to the end, buttons disable at the ends", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const prev = band(page).getByRole("button", { name: "Previous services" });
    const next = band(page).getByRole("button", { name: "Next services" });
    await band(page).scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    await expect(prev).toBeDisabled();
    expect(await fullyVisibleCards(page)).toBe(3);
    for (let i = 0; i < 4; i++) {
      await expect(next).toBeEnabled();
      await next.click();
      await page.waitForTimeout(450);
    }
    await expect(next).toBeDisabled();
    await expect(prev).toBeEnabled();
    expect(await fullyVisibleCards(page)).toBe(3);
    await expect(cardLinks(page).nth(6)).toBeInViewport({ ratio: 1 });
  });

  test("tablet shows two cards", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    await band(page).scrollIntoViewIfNeeded();
    expect(await fullyVisibleCards(page)).toBe(2);
  });

  test("phone shows one card and the edge of the next; no page overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await band(page).scrollIntoViewIfNeeded();
    expect(await fullyVisibleCards(page)).toBe(1);
    expect(await partlyVisibleCards(page)).toBe(2);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("Tab onto an off-screen card scrolls it into view", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await cardLinks(page).nth(3).focus();
    await page.keyboard.press("Tab");
    await expect(cardLinks(page).nth(4)).toBeFocused();
    await expect(cardLinks(page).nth(4)).toBeInViewport({ ratio: 1 });
  });
});

test("services carousel without JavaScript: buttons hidden, row scrolls, all links present (spec 004)", async ({ page }, info) => {
  test.skip(info.project.name !== "no-js");
  await page.goto("/");
  await expect(band(page).getByRole("button", { name: "Next services" })).toBeHidden();
  await expect(cardLinks(page)).toHaveCount(7);
  const vp = band(page).locator(".tg-carousel__viewport");
  const overflowX = await vp.evaluate((el) => getComputedStyle(el).overflowX);
  expect(["auto", "scroll"]).toContain(overflowX);
  await cardLinks(page).nth(6).scrollIntoViewIfNeeded();
  await expect(cardLinks(page).nth(6)).toBeVisible();
});

test.describe("home services band look (spec 004 US2)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));
  const tokenColour = (page: Page, token: string) =>
    page.evaluate((t) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, token);
  const iconBg = (page: Page, i: number) =>
    band(page).locator(".tg-shot").nth(i).locator(".tg-shot__icon").evaluate((e) => getComputedStyle(e).backgroundColor);
  const arrowBg = (page: Page, i: number) =>
    band(page).locator(".tg-shot").nth(i).locator(":scope > .tg-notch .tg-disc").evaluate((e) => getComputedStyle(e).backgroundColor);

  test("dark band; every card has icon in the photo notch, divider and arrow in the card notch", async ({ page }) => {
    await page.goto("/");
    const night = await tokenColour(page, "--night");
    expect(await band(page).evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(night);
    const cards = band(page).locator(".tg-shot");
    await expect(cards).toHaveCount(7);
    for (let i = 0; i < 7; i++) {
      const card = cards.nth(i);
      await expect(card.locator(".tg-media .tg-notch .tg-shot__icon .tg-i")).toHaveCount(1);
      await expect(card.locator(":scope > .tg-notch .tg-disc")).toHaveCount(1);
      expect(await card.locator(".tg-shot__title").evaluate((e) => parseFloat(getComputedStyle(e).borderBottomWidth))).toBeGreaterThanOrEqual(1);
      expect((await card.locator(".tg-shot__text").textContent())?.trim().length).toBeGreaterThan(0);
      // icon is drawn (mask image set), not an empty box
      expect(await card.locator(".tg-shot__icon .tg-i").evaluate((e) => getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage)).toContain("url(");
    }
  });

  test("hover and keyboard focus give the same brand state, on that card only", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const brand = await tokenColour(page, "--brand");
    await band(page).locator(".tg-shot").nth(0).hover();
    await page.waitForTimeout(300);
    expect(await iconBg(page, 0)).toBe(brand);
    expect(await arrowBg(page, 0)).toBe(brand);
    expect(await iconBg(page, 1)).not.toBe(brand);
    await page.mouse.move(0, 0);
    await cardLinks(page).nth(1).focus();
    await page.waitForTimeout(300);
    expect(await iconBg(page, 1)).toBe(brand);
    expect(await arrowBg(page, 1)).toBe(brand);
    expect(await iconBg(page, 0)).not.toBe(brand);
  });

  for (const w of [360, 768, 1280, 1920]) {
    test(`all cards equal height and summaries at most two lines at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      const m = await band(page).evaluate((b) =>
        [...b.querySelectorAll(".tg-shot")].map((c) => {
          const t = c.querySelector(".tg-shot__text")!;
          const s = getComputedStyle(t);
          const range = document.createRange();
          range.selectNodeContents(t);
          const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
          return { h: Math.round(c.getBoundingClientRect().height), lines, lh: parseFloat(s.lineHeight) };
        }),
      );
      expect(new Set(m.map((x) => x.h)).size).toBe(1);
      for (const x of m) expect(x.lines).toBeLessThanOrEqual(2);
    });
  }

  test("reduced motion: Next moves the row immediately", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const vp = band(page).locator(".tg-carousel__viewport");
    await band(page).getByRole("button", { name: "Next services" }).click();
    expect(await vp.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
    await ctx.close();
  });
});
