import {expect, test, type Locator} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {GraphBackground} from "../../components/GraphBackground";
import {localeDirection, locales, localeStorageKey} from "../../i18n/config";

test("the decorative graph stays out of keyboard navigation", async ({page}) => {
  const graph = renderToStaticMarkup(createElement(GraphBackground));
  await page.setContent(`<button>Start</button>${graph}<button>End</button>`);
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveJSProperty("inert", true);
  await canvas.evaluate(element => element.setAttribute("tabindex", "0"));
  await page.getByRole("button", {name: "Start"}).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", {name: "End"})).toBeFocused();
});

for (const locale of locales) {
  test(`public journey renders ${locale} with styles and no authenticated entry points`, async ({page, baseURL}) => {
    const messages = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    const failures: string[] = [];
    page.on("pageerror", error => failures.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400 && new URL(response.url()).origin === new URL(baseURL!).origin) failures.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(new URL(`${locale}/`, baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", localeDirection(locale));
    await expect(page.locator("body")).not.toContainText(/iot\.?erax/i);
    await expect(page.locator('a[href*="ioterax.com"]')).toHaveCount(0);
    const hero = page.locator(".hero-section");
    await expect(page.locator('header nav a[href="#open-source"]')).toHaveText("Open Source");
    await expect(hero.locator(".hero-kicker bdi")).toHaveText(messages.hero.eyebrow);
    await expect(hero.locator(".hero-kicker bdi")).toHaveAttribute("lang", "en");
    await expect(hero.locator("h1 span")).toHaveText(messages.hero.titleAccent);
    await expect(hero.locator(".button-primary")).toHaveText(messages.hero.demo);
    await expect(hero.locator(".hero-benefits li")).toHaveText(["Open Source", messages.hero.ownership, messages.hero.infrastructure]);
    await expect(hero.locator(".hero-status")).toHaveText(messages.hero.status);
    await expect(hero.locator(".lens-cover")).toHaveAttribute("href", "#lens-demo");
    await expect(hero.locator(".lens-checks > div")).toHaveCount(5);
    await expect(hero.locator(".lens-note")).toContainText(messages.lensPanel.sample);
    await expect(hero.locator(".lens-checks .is-warning")).toContainText(messages.lensPanel.attention);
    const section = page.locator("#contact");
    await expect(page.locator('header nav a[href="#contact"]')).toHaveText(messages.nav.contact);
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("heading")).toHaveText(messages.footer.tagline);
    await expect(footer.locator('a[href="#contact"]')).toHaveText(messages.footer.support);
    await expect(footer.getByRole("link", {name: messages.nav.github})).toHaveAttribute("href", "https://github.com/Storm-Harbor/storm-harbor-control-plane");
    await expect(footer.getByRole("link", {name: messages.footer.demo})).toHaveAttribute("href", "https://lens.stormharbor.io");
    await expect(footer.getByRole("link", {name: messages.nav.docs})).toHaveAttribute("href", "https://storm-harbor.github.io/storm-harbor-control-plane/");
    await expect(footer.getByRole("link", {name: "Apache 2.0"})).toHaveAttribute("href", "https://www.apache.org/licenses/LICENSE-2.0");
    await expect(section.locator("h2")).toHaveText(messages.contact.title);
    await expect(section.locator("p")).toHaveText(messages.contact.body);
    await expect(section.getByRole("link", {name: messages.contact.cta})).toHaveAttribute("href", "mailto:hello@stormharbor.io");
    await expect(section.locator(".contact-address bdi")).toHaveText("hello@stormharbor.io");
    await expect(page.locator('#support, a[href="#support"], #contact input')).toHaveCount(0);
    const contact = footer.getByRole("link", {name: "hello@stormharbor.io", exact: true});
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute("href", "mailto:hello@stormharbor.io");
    await expect(contact.locator("bdi")).toHaveCSS("direction", "ltr");
    await expect(page.getByRole("heading", {level: 1})).toContainText(messages.hero.title);
    await expect(page.locator(".film-trigger")).toHaveAttribute("href", new URL(`films/${locale}.mp4`, baseURL).pathname);
    await expect(page.locator(".film-trigger")).toContainText(messages.hero.watch);
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator(".hero-section h1 + p")).toHaveText(messages.hero.businessValue);
    await expect(page.getByRole("heading", {name: messages.platform.title, exact: true})).toBeVisible();
    await expect(page.getByRole("heading", {name: messages.business.title, exact: true})).toBeVisible();
    await expect(page.getByRole("heading", {name: messages.business.availableTitle, exact: true})).toBeVisible();
    const {cyber} = messages;
    const review = page.getByRole("region", {name: cyber.title, exact: true});
    await expect(review.locator(".cyber-eyebrow")).toHaveText(cyber.eyebrow);
    await expect(review.locator("p")).toHaveText(cyber.body);
    const topics = [cyber.exposure, cyber.safeguards, cyber.priorities];
    await expect(review.locator("dt")).toHaveText(topics.map(topic => topic.title));
    await expect(review.locator("dd")).toHaveText(topics.map(topic => topic.detail));
    await expect(review.locator("form, input, video, canvas, a")).toHaveCount(0);
    const campus = review.locator("img");
    await expect(campus).toHaveAttribute("alt", "");
    await expect(campus).toHaveAttribute("loading", "lazy");
    await review.scrollIntoViewIfNeeded();
    await expect.poll(() => campus.evaluate((image: HTMLImageElement) =>
      [image.naturalWidth, image.naturalHeight])).toEqual([3840, 2160]);
    const explore = review.getByRole("button", {name: cyber.open, exact: true});
    const areas = page.getByRole("dialog", {name: cyber.caption, exact: true});
    await expect(areas).toHaveCount(0);
    await explore.focus();
    await page.keyboard.press("Enter");
    await expect(areas).toBeVisible();
    const close = areas.getByRole("button", {name: cyber.close, exact: true});
    await expect(close).toBeFocused();
    const keys = ["identity", "isolation", "secrets", "supplyChain", "backups", "privacy", "response", "restoredService"];
    await expect(areas.getByRole("listitem")).toHaveCount(keys.length);
    await expect(areas.locator("h4")).toHaveText(keys.map(key => cyber.areas[key].title));
    await expect(areas.locator("li p")).toHaveText(keys.map(key => cyber.areas[key].question));
    await expect(areas.locator(".cyber-content > p")).toHaveText([cyber.intro, cyber.note]);
    await page.keyboard.press("Escape");
    await expect(explore).toBeFocused();
    await expect(page.locator('a[href="https://lens.stormharbor.io"]')).toHaveCount(6);
    await page.locator("#recovery-story").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("recovery-diagram")).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("recovery-diagram").getByRole("button")).toHaveCount(6);
    await expect(page.getByTestId("recovery-diagram").locator(".joint-link")).toHaveCount(5);
    await expect(page.locator("#recovery-story button")).toHaveCount(11);
    await expect(page.locator(".order-scenarios button span")).toHaveText([
      messages.business.baselineOutcome, messages.business.outageOutcome, messages.business.rehearsalOutcome,
    ]);
    await expect(page.getByTestId("business-impact")).toContainText(messages.business.outageOutcome);
    await expect(page.getByRole("link", {name: messages.auth.signIn, exact: true})).toHaveCount(0);
    await expect(page.locator("main")).toHaveCSS("background-color", "rgb(17, 24, 32)");
    await expect(page.locator("header nav")).toBeVisible();
    await expect(page.locator("header nav")).toHaveCSS("display", "flex");
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe(locale);
    await page.setViewportSize({width: 360, height: 800});
    await expect(review).toHaveCSS("direction", localeDirection(locale));
    expect(await review.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await explore.click();
    await expect(areas).toHaveCSS("direction", localeDirection(locale));
    expect(await areas.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    const numberLines = await areas.locator("li > span").evaluateAll(numbers => numbers.map(number => {
      const range = document.createRange();
      range.selectNodeContents(number);
      return range.getClientRects().length;
    }));
    expect(numberLines).toEqual(keys.map(() => 1));
    await areas.locator(".cyber-note").scrollIntoViewIfNeeded();
    await expect(close).toBeInViewport();
    await close.click();
    await expect(areas).toHaveCount(0);
    await expect(explore).toBeFocused();
    expect(failures).toEqual([]);
  });
}

for (const locale of ["pt-BR", "ar"]) {
  test(`the Harbor Lens previews share a column in ${locale}`, async ({page, baseURL}) => {
    await page.goto(new URL(`${locale}/`, baseURL).href);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1920, 1366, 1024, 960, 768, 390]) {
      await page.setViewportSize({width, height: 900});
      await expect.poll(() => page.evaluate(() => {
        const screen = document.querySelector<HTMLElement>(".lens-panel")!;
        const panel = screen.getBoundingClientRect();
        const demo = document.querySelector(".hero-scenarios-frame")!.getBoundingClientRect();
        // Compare the projected top corners, including the mirrored lighthouse in RTL.
        const transform = getComputedStyle(screen).transform;
        const matrix = new DOMMatrixReadOnly(transform === "none" ? undefined : transform);
        const top = (x: number) => {
          const point = matrix.transformPoint({x, y: -screen.offsetHeight / 2});
          return point.y / point.w;
        };
        const half = screen.offsetWidth / 2;
        const rise = (top(-half) - top(half)) * (document.dir === "rtl" ? -1 : 1);
        return {
          followsSlope: innerWidth > 960 ? rise > .02 * panel.width && rise < .08 * panel.width : rise === 0,
          aligned: Math.abs(panel.left - demo.left) < 1 && Math.abs(panel.right - demo.right) < 1,
          inside: panel.width > 0 && panel.left > 0 && panel.right < innerWidth,
          // The compact mobile panel stacks its content without the sidebar.
          proportional: innerWidth <= 580 || Math.abs(panel.height - demo.height) < 2,
        };
      })).toEqual({followsSlope: true, aligned: true, inside: true, proportional: true});
    }
  });
}

test("Lens presents three local previews and their rotation can be paused", async ({page, baseURL}) => {
  const messages = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  await page.clock.install();
  await page.goto(new URL("en-GB/", baseURL).href);
  const preview = page.getByRole("figure", {name: messages.dashboard.ariaLabel});
  const images = preview.locator("img");
  await expect(images).toHaveCount(3);
  await expect.poll(() => images.evaluateAll(nodes => nodes.every(node => {
    const image = node as HTMLImageElement;
    return image.complete && image.naturalWidth > 0 && new URL(image.src).origin === location.origin;
  }))).toBe(true);
  await expect(images.nth(0)).toHaveAttribute("data-active", "true");
  await page.clock.runFor(7200);
  await expect(images.nth(1)).toHaveAttribute("data-active", "true");
  await preview.getByRole("button", {name: messages.hero.pauseScenarios}).click();
  await page.getByRole("heading", {level: 1}).click();
  await page.clock.fastForward(8000);
  await expect(images.nth(1)).toHaveAttribute("data-active", "true");
  const evidence = preview.getByRole("button", {name: messages.business.evidence, exact: true});
  await evidence.focus();
  await evidence.press("Enter");
  await expect(evidence).toHaveAttribute("aria-pressed", "true");
  await expect(images.nth(2)).toHaveAttribute("data-active", "true");
});

test("Lens keeps manual selection with reduced motion on mobile", async ({page, baseURL}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.setViewportSize({width: 390, height: 844});
  await page.clock.install();
  await page.goto(new URL("ar/", baseURL).href);
  const preview = page.locator(".hero-scenarios");
  const images = preview.locator("img");
  await page.clock.runFor(8000);
  await expect(images.first()).toHaveAttribute("data-active", "true");
  await expect(preview.locator(".hero-scenarios-playback")).toBeHidden();
  await preview.getByRole("button").nth(1).click();
  await expect(images.nth(1)).toHaveAttribute("data-active", "true");
  await expect(images.nth(1)).toHaveCSS("transition-property", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const [locale, width] of [["en-US", 1740], ["pt-BR", 390], ["ar", 320]] as const) {
  test(`footer docks the language switcher and links to contact in ${locale}`, async ({page, baseURL}) => {
    const messages = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    await page.setViewportSize({width, height: 844});
    await page.goto(new URL(`${locale}/`, baseURL).href);
    const footer = page.getByRole("contentinfo");
    const trigger = page.getByRole("button", {name: messages.language.choose, exact: true});
    await expect(trigger).toHaveCSS("position", "fixed");
    await footer.scrollIntoViewIfNeeded();
    await expect(trigger).toHaveCSS("position", "static");
    await expect(trigger).toBeInViewport();
    await expect(trigger).toContainText(messages.language[locale]);
    expect(await footer.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await trigger.press("Enter");
    await expect(page.getByRole("menuitem")).toHaveCount(locales.length);
    await page.keyboard.press("Escape");
    await footer.getByRole("link", {name: messages.footer.support}).click();
    await expect(page.locator("#contact")).toBeInViewport();
    await expect(trigger).toHaveCSS("position", "fixed");
  });
}

test("language selection works on static hosting and explicit URLs override stored preferences", async ({page, baseURL}) => {
  const english = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  await page.goto(new URL("en-GB/", baseURL).href);
  await page.getByRole("button", {name: english.language.choose, exact: true}).click();
  await page.getByRole("menuitem", {name: english.language["pt-BR"]}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe("pt-BR");
  await page.goto(new URL("fr-FR/", baseURL).href);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr-FR");
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe("fr-FR");
});

for (const locale of ["ar", "he-IL", "ur-PK", "hi-IN", "zh-Hans", "ja-JP"]) {
  test(`mobile layout and scrolling language selector work in ${locale}`, async ({page, baseURL}) => {
    const messages = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    await page.setViewportSize({width: 390, height: 844});
    await page.goto(new URL(`${locale}/`, baseURL).href);
    await page.getByRole("button", {name: messages.nav.openMenu, exact: true}).click();
    await expect(page.locator("#mobile-navigation")).toBeVisible();
    await page.locator("#mobile-navigation").getByRole("link", {name: messages.nav.product, exact: false}).click();
    await expect(page.locator("#mobile-navigation")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button", {name: messages.language.choose, exact: true}).click();
    await expect(page.getByRole("menuitem")).toHaveCount(locales.length);
    const dropdown = page.getByRole("menu");
    await expect(dropdown).toHaveCSS("overflow-y", "auto");
    await expect.poll(async () => {
      const bounds = await dropdown.boundingBox();
      return Boolean(bounds && bounds.x >= 0 && bounds.y >= 0 &&
        bounds.x + bounds.width <= 390 && bounds.y + bounds.height <= 844);
    }).toBe(true);
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("lang", "vi-VN");
  });
}

test("root language selection respects Simplified Chinese script", async ({browser, baseURL}) => {
  for (const [requested, expected] of [["zh-CN", "zh-Hans"], ["zh-TW", "en-GB"], ["he-IL", "he-IL"]]) {
    const context = await browser.newContext({locale: requested});
    try {
      const page = await context.newPage();
      await page.goto(baseURL!);
      await expect(page.locator("html")).toHaveAttribute("lang", expected);
    } finally { await context.close(); }
  }
});

test("root entry resolves browser language and mobile navigation closes after selection", async ({browser, baseURL}) => {
  const context = await browser.newContext({locale: "pt-BR", viewport: {width: 390, height: 844}});
  const page = await context.newPage();
  try {
    const messages = JSON.parse(await readFile("messages/pt-BR.json", "utf8"));
    await page.goto(baseURL!);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await page.getByRole("button", {name: messages.nav.openMenu, exact: true}).click();
    const navigation = page.locator("#mobile-navigation");
    await expect(navigation).toBeVisible();
    await navigation.getByRole("link", {name: messages.nav.product, exact: false}).click();
    await expect(navigation).toHaveCount(0);
    await expect(page).toHaveURL(/#product$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});

test("unknown and authenticated paths return 404", async ({request, baseURL}) => {
  for (const path of ["missing/", "en-GB/login/", "en-GB/console/", "api/auth/login/"]) {
    const response = await request.get(new URL(path, baseURL).href);
    expect(response.status()).toBe(404);
  }
});


for (const locale of locales) {
  test(`order comparison highlights the selected step on desktop and mobile in ${locale}`, async ({page, baseURL}) => {
    const {business} = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    await page.goto(new URL(`${locale}/#recovery-story`, baseURL).href);
    const story = page.locator("#recovery-story");
    const options = story.getByRole("group", {name: business.scenarioLabel});
    const diagram = story.getByTestId("recovery-diagram");
    await expect(story.locator(".story-heading p")).toHaveText(business.intro);
    await expect(diagram).toHaveAccessibleName(business.graphLabel);
    await expect(diagram.locator(".story-art svg")).toHaveCount(6);
    await diagram.scrollIntoViewIfNeeded();
    await expect(diagram).toHaveAttribute("data-ready", "true");
    for (const width of [1440, 390]) {
      await page.setViewportSize({width, height: 900});
      for (const [scenario, step] of [["baseline", "service"], ["outage", "data"], ["rehearsal", "check"]]) {
        const option = options.getByRole("button", {name: business[scenario], exact: true});
        await expect(option).toHaveAccessibleDescription(business[`${scenario}Outcome`]);
        await option.press("Enter");
        await expect(option).toHaveAttribute("aria-pressed", "true");
        await expect(options.locator("span:visible")).toHaveCount(3);
        await diagram.scrollIntoViewIfNeeded();
        await expect(diagram.locator(".joint-link")).toHaveCount(5);
        await expect(diagram.getByRole("button", {pressed: true})).toHaveAccessibleName(business[step]);
        await expect(story.locator(".story-detail p")).toHaveText(business[`${step}Detail`]);
      }
      await story.locator(".order-inspect button").last().click();
      await expect(story.locator(".story-detail p")).toHaveText(business.evidenceDetail);
      await story.locator(".order-inspect button").first().click();
      await expect(story.locator(".story-detail p")).toHaveText(business.checkDetail);
      expect(await story.locator("h2, p, button").evaluateAll(nodes =>
        nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true);
    }
  });
}

test("business story explains scenarios and every step without contacting infrastructure", async ({page, baseURL}, testInfo) => {
  const messages = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  const failures: string[] = [];
  const external: string[] = [];
  page.on("pageerror", error => failures.push(error.message));
  page.on("request", request => { if (new URL(request.url()).origin !== new URL(baseURL!).origin) external.push(request.url()); });
  await page.goto(new URL("en-GB/", baseURL).href);
  const story = page.locator("#recovery-story");
  await story.scrollIntoViewIfNeeded();
  const diagram = page.getByTestId("recovery-diagram");
  await expect(diagram).toHaveAttribute("data-ready", "true");
  for (const scenario of ["baseline", "outage", "rehearsal"]) {
    await story.getByRole("button", {name: messages.business[scenario], exact: true}).click();
    await expect(page.getByTestId("business-impact")).toContainText(messages.business[`${scenario}Outcome`]);
    await expect(diagram).toHaveAttribute("data-ready", "true");
    await expect(diagram.getByRole("button")).toHaveCount(6);
    const focus = {baseline: "service", outage: "data", rehearsal: "check"}[scenario];
    await expect(diagram.locator(`[data-step="${focus}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(diagram.locator(".joint-link")).toHaveCount(5);
    await expect(diagram.locator('[data-step="data"]')).toContainText(messages.business[scenario === "outage" ? "blocked" : "healthy"]);
    if (scenario === "rehearsal") await expect(diagram.locator('[data-step="target"]')).toContainText(messages.business.verified);
  }
  for (const step of ["service", "apps", "data", "target", "check", "evidence"]) {
    const button = story.getByRole("button", {name: new RegExp(messages.business[step] + "$")});
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(story.locator(".story-detail p")).toHaveText(messages.business[`${step}Detail`]);
  }
  await diagram.locator('[data-step="data"]').click();
  await expect(story.locator(".story-detail p")).toHaveText(messages.business.dataDetail);
  await expect(story).toContainText(messages.business.objectives);
  await expect(story).toContainText(messages.business.sample);
  await story.screenshot({path: testInfo.outputPath("business-story-desktop.png"), style: "header, .skip-link { visibility: hidden !important; }"});
  const answer = page.locator("#questions details").nth(1);
  await answer.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(answer).toHaveAttribute("open", "");
  await expect(answer).toContainText(messages.business.faqTwoA);
  expect(failures).toEqual([]);
  expect(external).toEqual([]);
});

for (const locale of ["en-GB", "ar", "he-IL", "ur-PK"]) {
  test(`story stays readable after mobile/desktop resize in ${locale}`, async ({page, baseURL}, testInfo) => {
    const messages = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    await page.setViewportSize({width: 390, height: 844});
    await page.goto(new URL(`${locale}/`, baseURL).href);
    const story = page.locator("#recovery-story");
    await story.scrollIntoViewIfNeeded();
    const diagram = page.getByTestId("recovery-diagram");
    await expect(diagram).toHaveAttribute("data-ready", "true");
    await expect(diagram.getByRole("button")).toHaveCount(6);
    await expect(diagram.locator(".joint-link")).toHaveCount(5);
    for (const node of await diagram.getByRole("button").all()) {
      expect(await node.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    await diagram.locator('[data-step="service"]').click();
    await expect(story.locator(".story-detail")).toBeVisible();
    await expect(story.locator(".story-detail p")).toHaveText(messages.business.serviceDetail);
    const rtl = localeDirection(locale) === "rtl";
    const mobileFirst = await diagram.locator('[data-step="service"]').boundingBox();
    const mobileNext = await diagram.locator('[data-step="apps"]').boundingBox();
    expect(mobileFirst!.x > mobileNext!.x).toBe(rtl);
    const pointsLeft = await story.locator(".order-inspect button:last-of-type svg").evaluate(arrow => {
      const {transform} = getComputedStyle(arrow);
      return transform !== "none" && new DOMMatrixReadOnly(transform).a < 0;
    });
    expect(pointsLeft).toBe(rtl);
    const before = await diagram.locator('[data-step="evidence"]').boundingBox();
    expect(before!.height).toBeGreaterThan(70);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await story.getByRole("button", {name: messages.business.rehearsal, exact: true}).click();
    await expect(page.getByTestId("business-impact")).toContainText(messages.business.rehearsalOutcome);
    await story.screenshot({path: testInfo.outputPath(`business-story-${locale}-mobile.png`), style: "header, .skip-link { visibility: hidden !important; }"});
    await page.setViewportSize({width: 1440, height: 1000});
    await expect(story.locator(".story-detail")).toBeVisible();
    await expect(story.locator(".story-detail p")).toHaveText(messages.business.checkDetail);
    await expect(story.locator(".order-inspect button")).toHaveCount(2);
    await expect(diagram.locator(".joint-link")).toHaveCount(5);
    const first = await diagram.locator('[data-step="service"]').boundingBox();
    const last = await diagram.locator('[data-step="data"]').boundingBox();
    expect(first!.y).toBeCloseTo(last!.y, 0);
    expect(first!.x < last!.x).toBe(localeDirection(locale) === "ltr");
    await expect(diagram.getByRole("button")).toHaveCount(6);
    const bounds = await diagram.boundingBox();
    for (const node of await diagram.getByRole("button").all()) {
      const box = await node.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(bounds!.x);
      expect(box!.x + box!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width);
    }
  });
}

for (const width of [1440, 390]) {
  test(`Lens demo opens the canonical destination at width ${width}`, async ({page, context, baseURL}) => {
    const messages = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
    // This stub qualifies link behavior only. Live availability is probed separately.
    await context.route("https://lens.stormharbor.io/**", route => route.fulfill({contentType: "text/html", body: "<title>Destination fixture</title>"}));
    await page.setViewportSize({width, height: 1000});
    await page.goto(new URL("en-GB/", baseURL).href);
    if (width < 1280) await page.getByRole("button", {name: messages.nav.openMenu, exact: true}).click();
    const popupPromise = page.waitForEvent("popup");
    await page.locator("header").getByRole("link", {name: messages.business.demo, exact: true}).filter({visible: true}).click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL("https://lens.stormharbor.io/");
    if (width < 1280) await expect(page.locator("#mobile-navigation")).toHaveCount(0);
    await popup.close();
  });
}

test("public narrative remains available without JavaScript", async ({browser, baseURL}) => {
  const {business} = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  const context = await browser.newContext({javaScriptEnabled: false});
  try {
    const page = await context.newPage();
    await page.goto(new URL("en-GB/", baseURL).href);
    await expect(page.locator('#contact a[href="mailto:hello@stormharbor.io"]')).toHaveCount(2);
    await expect(page.locator("#contact .contact-address a")).toBeVisible();
    await expect(page.locator("#contact")).toContainText("hello@stormharbor.io");
    await expect(page.locator("#contact button")).toBeHidden();
    await expect(page.locator("#get-started")).toContainText("No cloud connection or real recovery.");
    await expect(page.locator(".order-scenarios button span")).toHaveText([
      business.baselineOutcome, business.outageOutcome, business.rehearsalOutcome,
    ]);
    await expect(page.locator('#recovery-story a[href="https://lens.stormharbor.io"]')).toBeVisible();
  } finally { await context.close(); }
});


test("optional diagram failure retains accessible step inspection", async ({page, baseURL}) => {
  const messages = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  await page.goto(new URL("en-GB/", baseURL).href);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("storm_harbor_locale"))).toBe("en-GB");
  const diagram = page.getByTestId("recovery-diagram");
  await expect(diagram.locator(".recovery-wires svg")).toHaveCount(0);
  // React is hydrated; block only subsequent optional chunks before scrolling.
  await page.route("**/_next/static/chunks/**", route => route.abort());
  await page.locator("#recovery-story").scrollIntoViewIfNeeded();
  await expect(page.locator("#recovery-story").getByRole("status")).toHaveText(messages.business.unavailable);
  await page.locator("#recovery-story").getByRole("button", {name: /Customer orders$/}).click();
  await expect(page.locator(".story-detail p")).toHaveText(messages.business.serviceDetail);
  await expect(page.locator('#recovery-story a[href="https://lens.stormharbor.io"]')).toBeVisible();
});

test("the film opens on request, supports captions and releases playback on Escape", async ({page, baseURL}) => {
  const messages = JSON.parse(await readFile("messages/pt-BR.json", "utf8"));
  const films: string[] = [];
  page.on("request", request => { if (request.url().endsWith(".mp4")) films.push(request.url()); });
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(new URL("pt-BR/", baseURL).href);
  const trigger = page.getByRole("link", {name: new RegExp(messages.hero.watch)});
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe("pt-BR");
  expect(films).toEqual([]);
  await expect(trigger).toHaveAccessibleName(messages.hero.watch);
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", {name: messages.hero.watch});
  await expect(dialog).toBeVisible();
  const video = dialog.locator("video");
  await expect(video).toHaveAttribute("src", /\/films\/pt-BR\.mp4$/);
  await expect(video.locator("track")).toHaveAttribute("srclang", "pt-BR");
  await expect(video.locator("track")).toHaveAttribute("src", /\/films\/pt-BR\.vtt$/);
  await expect.poll(() => films.length).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator("video")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

// Observe the uncancelled click before it hands off to the OS mail application.
async function expectMailDraft(link: Locator) {
  await link.evaluate(anchor => {
    window.addEventListener("click", event => {
      if (!event.defaultPrevented && event.composedPath().includes(anchor)) {
        anchor.setAttribute("data-draft", (anchor as HTMLAnchorElement).href);
      }
      event.preventDefault();
    }, {once: true});
  });
  await link.click();
  await expect(link).toHaveAttribute("data-draft", "mailto:hello@stormharbor.io");
}

test("the static preview serves byte ranges for film seeking", async ({request, baseURL}) => {
  const response = await request.get(new URL("films/pt-BR.mp4", baseURL).href, {
    headers: {Range: "bytes=1024-2047"},
  });
  expect(response.status()).toBe(206);
  expect(response.headers()["content-range"]).toMatch(/^bytes 1024-2047\/\d+$/);
  expect(await response.body()).toHaveLength(1024);
});

test("the film email follows the closing slide, including replay and rewind", async ({page, baseURL}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(new URL("pt-BR/", baseURL).href);
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe("pt-BR");
  const trigger = page.locator(".film-trigger");
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const link = dialog.getByRole("link", {name: /hello@stormharbor\.io/});
  await expect(link).toHaveCount(0);
  // Some browser builds lack the H.264 decoder and offer the MP4 directly.
  if (!await page.evaluate(() => document.createElement("video").canPlayType('video/mp4; codecs="avc1.420028, mp4a.40.2"'))) {
    await expect(dialog.getByRole("alert")).toBeVisible();
    await expect(dialog.getByRole("link")).toHaveAttribute("href", /pt-BR\.mp4$/);
    return;
  }
  const video = dialog.locator("video");
  // Metadata alone does not mean the browser can seek to the closing slide.
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) =>
    v.seekable.length ? v.seekable.end(v.seekable.length - 1) : 0
  )).toBeGreaterThan(83);
  await video.evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime = 83; });
  await expect(link).toBeVisible();
  await expectMailDraft(link);
  await video.evaluate((v: HTMLVideoElement) => { v.currentTime = 80; });
  await expect(link).toHaveCount(0);
  await video.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration; });
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(link).toHaveCount(0);
});

test("a missing film keeps a localized fallback and a way back to Lens", async ({page, baseURL}) => {
  const messages = JSON.parse(await readFile("messages/ar.json", "utf8"));
  await page.route("**/films/ar.mp4", route => route.abort());
  await page.goto(new URL("ar/", baseURL).href);
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe("ar");
  await page.locator(".film-trigger").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText(messages.hero.videoError);
  await expect(page.getByRole("link", {name: messages.hero.openVideo})).toHaveAttribute("href", /\/films\/ar\.mp4$/);
  await page.getByRole("button", {name: messages.hero.closeVideo}).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('.hero-section a[href="https://lens.stormharbor.io"]')).toBeVisible();
});

for (const [locale, width] of [["pt-BR", 1440], ["ar", 360]] as const) {
  test(`contact opens from navigation and allows copying the address in ${locale}`, async ({page, baseURL}, testInfo) => {
    const {contact: copy, nav} = JSON.parse(await readFile(`messages/${locale}.json`, "utf8"));
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.setViewportSize({width, height: 900});
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {value: {
        writeText: async (value: string) => {
          if (document.body.dataset.clipboard) throw new DOMException("Denied", "NotAllowedError");
          document.body.dataset.clipboard = value;
        },
      }});
    });
    const external: string[] = [];
    page.on("request", request => {
      if (new URL(request.url()).origin !== new URL(baseURL!).origin) external.push(request.url());
    });
    await page.goto(new URL(`${locale}/`, baseURL).href);
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe(locale);
    if (width < 1280) await page.getByRole("button", {name: nav.openMenu}).click();
    await page.locator('header a[href="#contact"]:visible').click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator("#mobile-navigation")).toHaveCount(0);
    const section = page.locator("#contact");
    await expect(section.locator("h2")).toBeInViewport();
    const email = section.locator(".contact-address bdi");
    await expect(email).toHaveCSS("direction", "ltr");
    await section.screenshot({path: testInfo.outputPath(`contact-${locale}.png`), style: "header, .language-trigger { visibility: hidden !important; }"});
    const button = section.getByRole("button", {name: copy.copy});
    await button.press("Enter");
    await expect(page.locator("body")).toHaveAttribute("data-clipboard", "hello@stormharbor.io");
    await expect(section.locator("[aria-live]")).toHaveText(copy.copied);
    await button.click();
    await expect(section.locator("[aria-live]")).toHaveText(copy.manual);
    await expect(email).toBeVisible();
    await expectMailDraft(section.getByRole("link", {name: copy.cta}));
    await expectMailDraft(section.getByRole("link", {name: "hello@stormharbor.io"}));
    expect(await section.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(external).toEqual([]);
  });
}
