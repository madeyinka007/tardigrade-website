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
      "Engineering Excellence in Every Project.",
      "Trusted Across Different Industries",
      "What Our Clients Say",
      "Read Our Latest News",
      "Have an Engineering Project in Mind?",
    ];
    const idx = order.map((h) => headings.indexOf(h));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    await expect(page.getByRole("heading", { name: "Trusted Across Different Industries" })).toHaveCount(1); // always shown since spec 006 (commitments)
    await expect(page.getByRole("heading", { name: "A Dependable Engineering Partner" })).toHaveCount(0); // removed at the owner's request (2026-12-14)
    await expect(page.getByRole("heading", { name: "Quality and Safety at Every Stage" })).toHaveCount(0); // removed at the owner's request (2026-12-14)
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

// ---------------------------------------------------------------------------------------------
// Spec 005: home projects showcase (contracts/projects-showcase.md)
const FEATURED = [
  ["split-air-conditioning-installation-epe", "Split Air Conditioning Installation", "Epe"],
  ["electrical-installation-of-package-units-warri", "Electrical Installation of Package Units", "Warri"],
  ["dehumidifier-installation-ibadan", "Dehumidifier Installation", "Ibadan"],
  ["chiller-consultation-and-repair-ekot-ekpene", "Chiller Consultation and Repair", "Ekot Ekpene"],
  ["chilled-water-system-installation-ado-ekiti", "Chilled Water System Installation", "Ado-Ekiti"],
  ["central-air-conditioning-installation-port-harcourt", "Central Air Conditioning System Installation", "Port Harcourt"],
] as const;
const showcase = (page: Page) => page.locator("section.projects-showcase");
const tiles = (page: Page) => showcase(page).locator("ul.mosaic > li:not([hidden])");
const boxes = (page: Page) =>
  tiles(page).evaluateAll((els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { slot: Number(e.getAttribute("data-slot")), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: r.width, h: r.height };
  }));
/** Tiles must not overlap and must fill a rectangle (straight outer edges, no holes). */
function expectSolidBlock(b: Awaited<ReturnType<typeof boxes>>, gap = 24) {
  const top = Math.min(...b.map((x) => x.top)), bottom = Math.max(...b.map((x) => x.bottom));
  const left = Math.min(...b.map((x) => x.left)), right = Math.max(...b.map((x) => x.right));
  for (const a of b) for (const c of b) if (a !== c)
    expect(a.right <= c.left + 1 || c.right <= a.left + 1 || a.bottom <= c.top + 1 || c.bottom <= a.top + 1, "tiles overlap").toBe(true);
  // Area check: tiles plus gaps cover the bounding block (allowing for the gap lines).
  const area = b.reduce((s, x) => s + x.w * x.h, 0);
  expect(area / ((right - left) * (bottom - top))).toBeGreaterThan(1 - (gap * 4) / Math.min(right - left, bottom - top));
}

test.describe("home projects showcase look (spec 005 US1)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("label, heading, six tiles in slots and Explore Our Projects", async ({ page }) => {
    await page.goto("/");
    const s = showcase(page);
    await expect(s).toHaveAttribute("aria-labelledby", "featured-title");
    await expect(s.locator("#featured-title")).toHaveText("Engineering Excellence in Every Project.");
    await expect(s.locator(".tg-head__lead")).toHaveCount(0); // subtitle removed at the owner's request (2026-12-14)
    await expect(s.locator(".tg-pretitle")).toHaveText(/Our Projects/i);
    await expect(s.locator("ul.mosaic")).toHaveAttribute("data-count", "6");
    expect(await tiles(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-slot")))).toEqual(["1", "2", "3", "4", "5", "6"]);
    await expect(s.locator(".tg-media--light")).toHaveCount(6); // no photos in fixtures → placeholders
    await expect(s.getByRole("link", { name: "Explore Our Projects" })).toHaveAttribute("href", "/projects");
  });

  test("desktop: two-row mosaic with tall and wide tiles and straight edges", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const b = await boxes(page);
    expect(b).toHaveLength(6);
    expect(Math.max(...b.map((x) => x.right))).toBeLessThanOrEqual(1280);
    const rowTops = new Set(b.map((x) => x.top));
    expect(rowTops.size).toBe(2);
    const by = (n: number) => b.find((x) => x.slot === n)!;
    expect(by(3).h / by(1).h).toBeGreaterThan(1.9); // tall
    expect(by(4).w / by(5).w).toBeGreaterThan(1.9); // wide
    expectSolidBlock(b);
  });

  test("tablet: two columns; phone: one column, no overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    expect(new Set((await boxes(page)).map((x) => x.left)).size).toBe(2);
    expectSolidBlock(await boxes(page));
    await page.setViewportSize({ width: 360, height: 800 });
    expect(new Set((await boxes(page)).map((x) => x.left)).size).toBe(1);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe("home projects showcase tiles (spec 005 US2)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport/context set per test"));
  const caption = (page: Page, i: number) => tiles(page).nth(i).locator(".tile-caption");
  const overlay = (page: Page, i: number) =>
    tiles(page).nth(i).locator(".tg-tile").evaluate((a) => getComputedStyle(a, "::after").opacity);

  test("each tile is a link named by title and location, to its project", async ({ page }) => {
    await page.goto("/");
    for (const [i, [slug, title, location]] of FEATURED.entries()) {
      const link = tiles(page).nth(i).getByRole("link");
      await expect(link).toHaveAccessibleName(new RegExp(`${title}.*${location}`));
      await expect(link).toHaveAttribute("href", `/projects/${slug}`);
    }
  });

  test("hover and keyboard focus show the same overlay and caption, on that tile only", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await showcase(page).scrollIntoViewIfNeeded();
    await expect(caption(page, 0)).toHaveCSS("opacity", "0");
    await tiles(page).nth(0).hover();
    await expect(caption(page, 0)).toHaveCSS("opacity", "1");
    await expect(caption(page, 1)).toHaveCSS("opacity", "0");
    const hovered = await overlay(page, 0);
    expect(Number(hovered)).toBeGreaterThan(0.8);
    await page.mouse.move(0, 0);
    await tiles(page).nth(1).getByRole("link").focus();
    await page.keyboard.press("Tab");
    await expect(tiles(page).nth(2).getByRole("link")).toBeFocused();
    await expect(caption(page, 2)).toHaveCSS("opacity", "1");
    expect(await overlay(page, 2)).toBe(hovered);
    const outline = await tiles(page).nth(2).locator(".tg-tile").evaluate((a) => getComputedStyle(a).outlineStyle);
    expect(outline).not.toBe("none");
  });

  test("captions stay inside their tiles at 1280px", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const out = await tiles(page).evaluateAll((els) => els.filter((li) => {
      const t = li.getBoundingClientRect(), c = li.querySelector(".tile-caption")!.getBoundingClientRect();
      return c.left < t.left - 1 || c.right > t.right + 1 || c.top < t.top - 1 || c.bottom > t.bottom + 1;
    }).length);
    expect(out).toBe(0);
  });

  test("touch screens show captions without hover", async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto("/");
    for (let i = 0; i < 6; i++) await expect(caption(page, i)).toHaveCSS("opacity", "1");
    await ctx.close();
  });

  test("reduced motion: no overlay or caption transition", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const t = await tiles(page).nth(0).locator(".tile-caption").evaluate((e) => ({ prop: getComputedStyle(e).transitionProperty, dur: getComputedStyle(e).transitionDuration }));
    // No transition, or the site-wide reduced-motion rule's 0.01ms duration.
    expect(t.prop === "none" || t.dur.split(",").every((d) => parseFloat(d) <= 0.01)).toBe(true);
    await ctx.close();
  });
});

test.describe("home projects showcase filters (spec 005 US3)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));
  const pills = (page: Page) => showcase(page).locator(".filter-tabs a.tg-tab");
  const status = (page: Page) => showcase(page).locator("[data-showcase-status]");

  test("pills are All, Electrical, Mechanical, HVAC; filtering re-forms the mosaic", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    expect((await pills(page).allTextContents()).map((t) => t.trim())).toEqual(["All", "Electrical", "Mechanical", "HVAC"]);
    await expect(pills(page).first()).toHaveAttribute("aria-current", "true");

    await pills(page).filter({ hasText: "HVAC" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(showcase(page).locator("ul.mosaic")).toHaveAttribute("data-count", "5");
    await expect(tiles(page)).toHaveCount(5);
    expect(await tiles(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-slot")))).toEqual(["1", "2", "3", "4", "5"]);
    await expect(pills(page).filter({ hasText: "HVAC" })).toHaveAttribute("aria-current", "true");
    await expect(pills(page).first()).not.toHaveAttribute("aria-current", /.*/);
    await expect(status(page)).toHaveText("Showing 5 projects: HVAC");
    expectSolidBlock(await boxes(page));

    await pills(page).filter({ hasText: "Electrical" }).click();
    await expect(tiles(page)).toHaveCount(1);
    await expect(status(page)).toHaveText("Showing 1 project: Electrical");
    const one = (await boxes(page))[0]!;
    const grid = await showcase(page).locator("ul.mosaic").boundingBox();
    expect(Math.abs(one.w - grid!.width)).toBeLessThan(2);

    await pills(page).filter({ hasText: "All" }).click();
    await expect(tiles(page)).toHaveCount(6);
  });

  test("tablet: a single filtered tile spans the full width (no empty cell)", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    await pills(page).filter({ hasText: "Mechanical" }).click();
    await expect(tiles(page)).toHaveCount(1);
    const one = (await boxes(page))[0]!;
    const grid = await showcase(page).locator("ul.mosaic").boundingBox();
    expect(Math.abs(one.w - grid!.width)).toBeLessThan(2);
    await pills(page).filter({ hasText: "HVAC" }).click();
    expectSolidBlock(await boxes(page));
  });
});

test("projects showcase filters without JavaScript go to the Projects page (spec 005)", async ({ page }, info) => {
  test.skip(info.project.name !== "no-js");
  await page.goto("/");
  await page.locator("section.projects-showcase .filter-tabs a", { hasText: "HVAC" }).click();
  await expect(page).toHaveURL(/\/projects\/category\/hvac$/);
});

// ---------------------------------------------------------------------------------------------
// Spec 006: home clients section (contracts/clients-section.md)
const COMMITMENTS = ["01. Quality", "02. Compliance", "03. Delivery", "04. Cost Saving"];
const clientsSec = (page: Page) => page.locator("section#clients-section");
const commitments = (page: Page) => clientsSec(page).locator("ol.commitments__row > li.commitment");
const brand = (page: Page) =>
  page.evaluate(() => {
    const d = document.createElement("div");
    d.style.color = "var(--brand)";
    document.body.append(d);
    const c = getComputedStyle(d).color;
    d.remove();
    return c;
  });
const fullyVisible = (page: Page) =>
  commitments(page).evaluateAll((els) => {
    const vp = els[0]!.parentElement!.getBoundingClientRect();
    return els.filter((e) => { const r = e.getBoundingClientRect(); return r.left >= vp.left - 1 && r.right <= vp.right + 1; }).length;
  });

test.describe("home clients section commitments (spec 006 US1)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("pill, heading, no lead, four numbered commitments in order", async ({ page }) => {
    await page.goto("/");
    const sec = clientsSec(page);
    await expect(sec).toHaveAttribute("aria-labelledby", "clients-title");
    await expect(sec.locator("#clients-title")).toHaveText("Trusted Across Different Industries");
    await expect(sec.locator(".tg-pretitle")).toHaveText(/Our Clients/i);
    await expect(sec.locator(".tg-head__lead")).toHaveCount(0);
    await expect(commitments(page)).toHaveCount(4);
    expect((await commitments(page).locator("h3").allTextContents()).map((t) => t.trim())).toEqual(COMMITMENTS);
    for (let i = 0; i < 4; i++) await expect(commitments(page).nth(i).locator("p")).not.toBeEmpty();
  });

  test("desktop: one row on a full-width line, dots on the line, descriptions ≤ 2 lines, no buttons", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await clientsSec(page).scrollIntoViewIfNeeded();
    expect(await fullyVisible(page)).toBe(4);
    const m = await page.evaluate(() => {
      const wrap = document.querySelector(".commitments")!;
      const line = getComputedStyle(wrap, "::before");
      const wr = wrap.getBoundingClientRect();
      const lineY = wr.top + parseFloat(line.top) + parseFloat(line.height) / 2;
      const dots = [...document.querySelectorAll(".commitment__dot")].map((d) => { const r = d.getBoundingClientRect(); return r.top + r.height / 2; });
      const tops = [...document.querySelectorAll(".commitment")].map((e) => Math.round(e.getBoundingClientRect().top));
      const lines = [...document.querySelectorAll(".commitment p")].map((p) => {
        const range = document.createRange();
        range.selectNodeContents(p);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      });
      return { lineY, lineW: parseFloat(line.width), dots, tops, lines, vw: document.documentElement.clientWidth };
    });
    for (const y of m.dots) expect(Math.abs(y - m.lineY)).toBeLessThanOrEqual(1);
    expect(new Set(m.tops).size).toBe(1);
    expect(m.lineW).toBeGreaterThanOrEqual(m.vw - 1);
    for (const l of m.lines) expect(l).toBeLessThanOrEqual(2);
    await expect(clientsSec(page).getByRole("button", { name: "Next commitments" })).toBeHidden();
    await expect(clientsSec(page).getByRole("button", { name: "Previous commitments" })).toBeHidden();
  });

  test("hover turns that commitment's disc and dot brand, others unchanged", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const b = await brand(page);
    const third = commitments(page).nth(2);
    await third.hover();
    await expect(third.locator(".commitment__disc")).toHaveCSS("background-color", b);
    await expect(third.locator(".commitment__dot")).toHaveCSS("background-color", b);
    await expect(commitments(page).nth(0).locator(".commitment__disc")).not.toHaveCSS("background-color", b);
  });

  test("phone: buttons step one item and disable at the ends", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    const prev = clientsSec(page).getByRole("button", { name: "Previous commitments" });
    const next = clientsSec(page).getByRole("button", { name: "Next commitments" });
    await clientsSec(page).scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    await expect(prev).toBeDisabled();
    expect(await fullyVisible(page)).toBe(1);
    for (let i = 0; i < 3; i++) {
      await expect(next).toBeEnabled();
      await next.click();
      await page.waitForTimeout(450);
      await expect(commitments(page).nth(i + 1)).toBeInViewport({ ratio: 1 });
    }
    await expect(next).toBeDisabled();
    await expect(prev).toBeEnabled();
  });

  for (const w of [320, 768, 1920]) {
    test(`no page overflow and all commitments reachable at ${w}px (SC-002)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      for (let i = 0; i < 4; i++) {
        const item = commitments(page).nth(i);
        await item.scrollIntoViewIfNeeded();
        await expect(item.locator("h3")).toBeInViewport({ ratio: 1 });
        await expect(item.locator("p")).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test("reduced motion: no colour transition on the disc", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const tr = await commitments(page).first().locator(".commitment__disc").evaluate((e) => {
      const cs = getComputedStyle(e);
      return { prop: cs.transitionProperty, dur: Math.max(...cs.transitionDuration.split(",").map((d) => parseFloat(d))) };
    });
    expect(tr.prop === "none" || tr.dur <= 0.01).toBe(true);
    await ctx.close();
  });
});

test("clients commitments without JavaScript: buttons hidden, row focusable and scrollable (spec 006)", async ({ page }, info) => {
  test.skip(info.project.name !== "no-js");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(clientsSec(page).getByRole("button", { name: "Next commitments" })).toBeHidden();
  await expect(commitments(page)).toHaveCount(4);
  const vp = clientsSec(page).locator("ol.commitments__row");
  await expect(vp).toHaveAttribute("tabindex", "0");
  await expect(vp).toHaveAttribute("aria-label", "Our commitments");
  expect(await vp.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
});

const CLIENT_NAMES = [
  "Fixture Approved Client", "Fixture Client Alpha", "Fixture Client Bravo", "Fixture Client Charlie",
  "Fixture Client Delta", "Fixture Client Echo", "Fixture Name Only Client",
];
const logoCells = (page: Page) => clientsSec(page).locator("ul.logo-grid > li:not(.logo-grid__fill)");
const gridRows = (page: Page) =>
  clientsSec(page).locator("ul.logo-grid > li").evaluateAll((all) => {
    const els = all.filter((e) => e.getBoundingClientRect().width > 0); // visible cells, including blanks
    const g = els[0]!.parentElement!.getBoundingClientRect();
    const cells = els.map((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), right: r.right, h: Math.round(r.height) }; });
    const rows = [...new Set(cells.map((c) => c.top))].map((top) => cells.filter((c) => c.top === top));
    return {
      rows: rows.map((r) => ({ n: r.length, lefts: r.map((c) => c.left), left: Math.min(...r.map((c) => c.left)), right: Math.max(...r.map((c) => c.right)) })),
      heights: cells.map((c) => c.h), gl: g.left, gr: g.right,
    };
  });

test.describe("home clients logo grid (spec 006 US2)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("approved clients in name order; logos named and grey, name-only client as text", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(logoCells(page)).toHaveCount(7);
    expect((await logoCells(page).evaluateAll((els) => els.map((e) => (e.querySelector("img")?.getAttribute("alt") ?? e.textContent ?? "").trim())))).toEqual(CLIENT_NAMES);
    await expect(logoCells(page).last().locator("img")).toHaveCount(0);
    await expect(logoCells(page).last()).toHaveText("Fixture Name Only Client");
    const logo = logoCells(page).nth(1).locator("img");
    await logo.scrollIntoViewIfNeeded();
    expect(await logo.evaluate((e) => getComputedStyle(e).filter)).toContain("grayscale");
    await logoCells(page).nth(1).hover();
    await expect(logo).toHaveCSS("filter", "none");
  });

  for (const [w, perRow] of [[1280, [5, 5]], [800, [3, 3, 3]], [360, [2, 2, 2, 2]]] as const) {
    test(`${w}px: full rows of ${perRow[0]} (blanks complete the last), columns aligned, straight edges`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      const g = await gridRows(page);
      expect(g.rows.map((r) => r.n)).toEqual([...perRow]);
      for (const r of g.rows) {
        expect(Math.abs(r.left - (g.gl + 1))).toBeLessThanOrEqual(1);
        expect(Math.abs(r.right - (g.gr - 1))).toBeLessThanOrEqual(1);
      }
      for (const r of g.rows) expect(r.lefts).toEqual(g.rows[0]!.lefts); // dividers line up across rows
      expect(new Set(g.heights).size).toBe(1);
    });
  }

  test("no page overflow at 320px with the grid", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

// ---------------------------------------------------------------------------------------------
// Spec 007: home testimonials (contracts/testimonials-section.md)
const tSec = (page: Page) => page.locator("section#testimonials");
const tCards = (page: Page) => tSec(page).locator("li.testimonial");
const tVisible = (page: Page) =>
  tCards(page).evaluateAll((els) => {
    const vp = els[0]!.closest(".tg-carousel__viewport")!.getBoundingClientRect();
    return els.filter((e) => { const r = e.getBoundingClientRect(); return r.left >= vp.left - 1 && r.right <= vp.right + 1; }).length;
  });

test.describe("home testimonials (spec 007 US1)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("below the clients section, above the closing CTA; pill, heading, quote cards", async ({ page }) => {
    await page.goto("/");
    const sec = tSec(page);
    await expect(sec).toHaveAttribute("aria-labelledby", "testimonials-title");
    await expect(sec.locator("#testimonials-title")).toHaveText("What Our Clients Say");
    await expect(sec.locator(".tg-pretitle")).toHaveText(/Testimonials/i);
    const order = await page.evaluate(() => {
      const ids = ["clients-section", "testimonials", "final-cta-title"].map((id) => document.getElementById(id)!);
      return ids.every((e, i) => i === 0 || (ids[i - 1]!.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
    });
    expect(order).toBe(true);
    expect(await tCards(page).count()).toBeGreaterThanOrEqual(5);
    const first = tCards(page).first();
    await expect(first.locator("figure blockquote")).not.toBeEmpty();
    await expect(first.locator("figcaption")).toContainText("/");
    await expect(first.locator(".tg-stars .tg-i--star")).toHaveCount(5);
    await expect(first.locator(".tg-stars")).toHaveAttribute("aria-hidden", "true");
    await expect(first.locator(".visually-hidden")).toHaveText("Rated 5 out of 5");
    await expect(first.locator(".tg-quote__mark")).toHaveCount(1);
    await expect(first.locator(".tg-notch .tg-avatar")).toHaveCount(1);
  });

  test("desktop: three equal cards, names aligned, Next steps one card and disables at the end", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await tSec(page).scrollIntoViewIfNeeded();
    expect(await tVisible(page)).toBe(3);
    const m = await tCards(page).evaluateAll((els) => els.map((e) => ({ h: Math.round(e.querySelector("figure")!.getBoundingClientRect().height), y: Math.round(e.querySelector("figcaption")!.getBoundingClientRect().top) })));
    expect(new Set(m.map((x) => x.h)).size).toBe(1);
    expect(new Set(m.map((x) => x.y)).size).toBe(1);
    const prev = tSec(page).getByRole("button", { name: "Previous testimonials" });
    const next = tSec(page).getByRole("button", { name: "Next testimonials" });
    await expect(prev).toBeDisabled();
    const n = await tCards(page).count();
    for (let i = 0; i < n - 3; i++) {
      await expect(next).toBeEnabled();
      await next.click();
      await page.waitForTimeout(450);
    }
    await expect(next).toBeDisabled();
    await expect(prev).toBeEnabled();
    await expect(tCards(page).last()).toBeInViewport({ ratio: 1 });
  });

  test("tablet two cards; phone one card plus the edge of the next, buttons below the row", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    await tSec(page).scrollIntoViewIfNeeded();
    expect(await tVisible(page)).toBe(2);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(200);
    expect(await tVisible(page)).toBe(1);
    const below = await tSec(page).evaluate((s) => {
      const vp = s.querySelector(".tg-carousel__viewport")!.getBoundingClientRect();
      const b = s.querySelector("[data-next]")!.getBoundingClientRect();
      return b.top >= vp.bottom - 1;
    });
    expect(below).toBe(true);
  });

  for (const w of [320, 1920]) {
    test(`no page overflow at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    });
  }

  test("reduced motion: Next moves the row immediately", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const vp = tSec(page).locator(".tg-carousel__viewport");
    await tSec(page).getByRole("button", { name: "Next testimonials" }).click();
    expect(await vp.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
    await ctx.close();
  });
});

test("testimonials without JavaScript: buttons hidden, row focusable and scrollable (spec 007)", async ({ page }, info) => {
  test.skip(info.project.name !== "no-js");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(tSec(page).getByRole("button", { name: "Next testimonials" })).toBeHidden();
  const vp = tSec(page).locator(".tg-carousel__viewport");
  await expect(vp).toHaveAttribute("tabindex", "0");
  await expect(vp).toHaveAttribute("aria-label", "Client testimonials");
  expect(await vp.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
});

test.describe("home testimonials: samples and approved testimonials (spec 007 US2)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("samples carry data-sample, a visible Sample tag and initials; the approved card shows photo and organisation", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const samples = tCards(page).and(page.locator("[data-sample]"));
    expect(await samples.count()).toBe(5);
    for (let i = 0; i < 5; i++) {
      await expect(samples.nth(i).locator(".testimonial__sample")).toHaveText("Sample");
      await expect(samples.nth(i).locator(".tg-avatar")).toHaveText(/^[A-Z]{2}$/);
    }
    const real = tCards(page).filter({ hasText: "Fixture Person" });
    await expect(real).not.toHaveAttribute("data-sample");
    await expect(real.locator(".testimonial__sample")).toHaveCount(0);
    await expect(real.locator(".tg-avatar img")).toHaveAttribute("alt", "Fixture Person");
    await expect(real.locator("figcaption small")).toHaveText("/Test Manager, Fixture Approved Client");
  });

  test("a single testimonial is one centred card with no buttons", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    // Reduce the rendered list to one card (the layout and enhancer react to data-count and scroll).
    await tSec(page).evaluate((s) => {
      s.querySelectorAll("li.testimonial").forEach((li, i) => i > 0 && li.remove());
      s.setAttribute("data-count", "1");
      s.querySelector(".tg-carousel__viewport")!.dispatchEvent(new Event("scroll"));
    });
    await page.waitForTimeout(100);
    const c = await tSec(page).evaluate((s) => {
      const vp = s.querySelector(".tg-carousel__viewport")!.getBoundingClientRect();
      const card = s.querySelector("li.testimonial")!.getBoundingClientRect();
      return { vp: vp.left + vp.width / 2, card: card.left + card.width / 2 };
    });
    expect(Math.abs(c.card - c.vp)).toBeLessThanOrEqual(1);
    await expect(tSec(page).getByRole("button", { name: "Next testimonials" })).toBeHidden();
    await expect(tSec(page).getByRole("button", { name: "Previous testimonials" })).toBeHidden();
  });
});

// ---------------------------------------------------------------------------------------------
// Spec 008: home latest articles (contracts/latest-articles-section.md)
const laSec = (page: Page) => page.locator("section#latest-articles");
const laCards = (page: Page) => laSec(page).locator("article.article-card--home");

test.describe("home latest articles (spec 008 US1)", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium", "viewport set per test"));

  test("below the testimonials; pill, heading, the three newest articles with category, date, author, title", async ({ page }) => {
    // The three newest published articles, from the blog listing (featured + list) by date.
    await page.goto("/blog");
    const newest = (
      await page.locator("main article").evaluateAll((els) =>
        els.map((e) => ({ t: e.querySelector("h2 a, h3 a")?.textContent?.trim() ?? "", d: e.querySelector("time")?.getAttribute("datetime") ?? "" })),
      )
    )
      .filter((x) => x.t && x.d)
      .sort((x, y) => y.d.localeCompare(x.d))
      .slice(0, 3)
      .map((x) => x.t);
    await page.goto("/");
    const sec = laSec(page);
    await expect(sec).toHaveAttribute("aria-labelledby", "latest-articles-title");
    await expect(sec.locator("#latest-articles-title")).toHaveText("Read Our Latest News");
    await expect(sec.locator(".tg-pretitle")).toHaveText(/Latest Articles/i);
    const order = await page.evaluate(() => {
      const ids = ["testimonials", "latest-articles", "final-cta-title"].map((id) => document.getElementById(id)!);
      return ids.every((e, i) => i === 0 || (ids[i - 1]!.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
    });
    expect(order).toBe(true);
    await expect(laCards(page)).toHaveCount(3);
    expect((await laCards(page).locator("h3").allTextContents()).map((t) => t.trim())).toEqual(newest);
    for (let i = 0; i < 3; i++) {
      const c = laCards(page).nth(i);
      await expect(c.locator("h3 a")).toHaveAttribute("href", /^\/blog\/[a-z0-9-]+$/);
      await expect(c.locator(".tg-notch--label")).not.toBeEmpty();
      await expect(c.locator(".tg-meta time")).toHaveAttribute("datetime", /\d{4}-\d{2}-\d{2}/);
      await expect(c.locator(".tg-meta")).toContainText(/By \S/);
      await expect(c.locator(".tg-meta .tg-i--user")).toHaveCount(1);
      await expect(c.locator(".tg-more")).toContainText("Read More");
      await expect(c.locator("p")).toHaveCount(0); // no excerpt
      await expect(c.locator(".tg-meta")).not.toContainText("min read");
      expect(await c.locator(".tg-media-wrap img, .tg-media-wrap .tg-media--light").count()).toBeGreaterThan(0);
    }
  });

  test("desktop: one row, equal heights, Read More aligned, titles ≤ 3 lines", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const m = await laCards(page).evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      const h = e.querySelector("h3")!;
      const range = document.createRange();
      range.selectNodeContents(h);
      return { top: Math.round(r.top), h: Math.round(r.height), more: Math.round(e.querySelector(".tg-more")!.getBoundingClientRect().top), lines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) };
    }));
    expect(new Set(m.map((x) => x.top)).size).toBe(1);
    expect(new Set(m.map((x) => x.h)).size).toBe(1);
    expect(new Set(m.map((x) => x.more)).size).toBe(1);
    for (const x of m) expect(x.lines).toBeLessThanOrEqual(3);
  });

  test("hover and keyboard focus both turn the arrow brand; focus shows the outline", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const b = await brand(page);
    const disc = (i: number) => laCards(page).nth(i).locator(".tg-more .tg-disc");
    await laCards(page).nth(0).hover();
    await expect(disc(0)).toHaveCSS("background-color", b);
    await page.mouse.move(0, 0);
    await laCards(page).nth(1).locator("h3 a").focus();
    await expect(disc(1)).toHaveCSS("background-color", b);
    await expect(laCards(page).nth(1)).not.toHaveCSS("outline-style", "none");
  });

  test("clicking the photo opens the article", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const href = await laCards(page).first().locator("h3 a").getAttribute("href");
    // Click where the photo is, as a visitor would: the card's stretched link covers it. The site
    // scrolls smoothly, so wait for the scroll to settle before measuring.
    await laCards(page).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const box = (await laCards(page).first().locator(".tg-media-wrap").boundingBox())!;
    await page.mouse.click(box.x + 40, box.y + 40);
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("tablet two per row (third centred below); phone one per row", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    const at800 = await laCards(page).evaluateAll((els) => {
      const list = els[0]!.closest("ul")!.getBoundingClientRect();
      const r = els.map((e) => e.getBoundingClientRect());
      return { rows: new Set(r.map((x) => Math.round(x.top))).size, thirdCentre: r[2]!.left + r[2]!.width / 2, listCentre: list.left + list.width / 2 };
    });
    expect(at800.rows).toBe(2);
    expect(Math.abs(at800.thirdCentre - at800.listCentre)).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(100);
    const rows = await laCards(page).evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
    expect(rows).toBe(3);
  });

  for (const w of [320, 768, 1920]) {
    test(`no page overflow at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    });
  }

  test("a single article is one centred card", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await laSec(page).evaluate((s) => {
      s.querySelectorAll(".latest-articles__list > li").forEach((li, i) => i > 0 && li.remove());
      s.querySelector(".latest-articles__list")!.setAttribute("data-count", "1");
    });
    const c = await laSec(page).evaluate((s) => {
      const list = s.querySelector(".latest-articles__list")!.getBoundingClientRect();
      const card = s.querySelector(".latest-articles__list > li")!.getBoundingClientRect();
      return { list: list.left + list.width / 2, card: card.left + card.width / 2 };
    });
    expect(Math.abs(c.card - c.list)).toBeLessThanOrEqual(1);
  });
});

test("latest articles without JavaScript: cards are plain links (spec 008)", async ({ page }, info) => {
  test.skip(info.project.name !== "no-js");
  await page.goto("/");
  const href = await laCards(page).first().locator("h3 a").getAttribute("href");
  await laCards(page).first().locator("h3 a").click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});
