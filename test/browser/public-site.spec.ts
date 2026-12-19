import {expect, test} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {localeDirection, locales, localeStorageKey} from "../../i18n/config";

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
    const contact = page.locator("footer").getByRole("link", {name: "hello@stormharbor.io", exact: true});
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute("href", "mailto:hello@stormharbor.io");
    await expect(contact.locator("bdi")).toHaveCSS("direction", "ltr");
    await expect(page.getByRole("heading", {level: 1})).toContainText(messages.hero.title);
    await expect(page.locator(".hero-section h1 + p")).toHaveText(messages.hero.businessValue);
    await expect(page.getByRole("heading", {name: messages.platform.title, exact: true})).toBeVisible();
    await expect(page.getByRole("heading", {name: messages.business.title, exact: true})).toBeVisible();
    await expect(page.getByRole("heading", {name: messages.business.availableTitle, exact: true})).toBeVisible();
    await expect(page.locator('a[href="https://lens.stormharbor.io"]')).toHaveCount(6);
    await page.locator("#recovery-story").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("recovery-diagram")).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("recovery-diagram").locator(".joint-element")).toHaveCount(6);
    await expect(page.getByTestId("business-impact")).toContainText(messages.business.outageOutcome);
    await expect(page.getByRole("link", {name: messages.auth.signIn, exact: true})).toHaveCount(0);
    await expect(page.locator("main")).toHaveCSS("background-color", "rgb(17, 24, 32)");
    await expect(page.locator("header nav")).toBeVisible();
    await expect(page.locator("header nav")).toHaveCSS("display", "flex");
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), localeStorageKey)).toBe(locale);
    expect(failures).toEqual([]);
  });
}

test("hero presents three local previews and their rotation can be paused", async ({page, baseURL}) => {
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

test("hero keeps manual selection with reduced motion on mobile", async ({page, baseURL}) => {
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
    await expect(diagram.locator(".joint-element")).toHaveCount(6);
    await expect(diagram.locator('[model-id="data"]')).toContainText(messages.business[scenario === "outage" ? "blocked" : "healthy"]);
    if (scenario === "rehearsal") await expect(diagram.locator('[model-id="target"]')).toContainText(messages.business.verified);
  }
  for (const step of ["service", "apps", "data", "target", "check", "evidence"]) {
    const button = story.getByRole("button", {name: new RegExp(messages.business[step] + "$")});
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("business-impact")).toContainText(messages.business[`${step}Detail`]);
  }
  await diagram.locator('[model-id="data"]').click();
  await expect(page.getByTestId("business-impact")).toContainText(messages.business.dataDetail);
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
    await expect(diagram.locator(".joint-element")).toHaveCount(6);
    for (const node of await diagram.locator(".joint-element").all()) {
      const rect = await node.locator("rect").boundingBox();
      for (const text of await node.locator("text").all()) {
        const box = await text.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(rect!.x - 1);
        expect(box!.x + box!.width).toBeLessThanOrEqual(rect!.x + rect!.width + 1);
      }
    }
    const before = await diagram.locator('[model-id="evidence"]').boundingBox();
    expect(before!.height).toBeGreaterThan(70);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await story.getByRole("button", {name: messages.business.rehearsal, exact: true}).click();
    await expect(page.getByTestId("business-impact")).toContainText(messages.business.rehearsalOutcome);
    await story.screenshot({path: testInfo.outputPath(`business-story-${locale}-mobile.png`), style: "header, .skip-link { visibility: hidden !important; }"});
    await page.setViewportSize({width: 1440, height: 1000});
    await expect.poll(async () => (await diagram.boundingBox())!.height).toBe(360);
    await expect(diagram.locator(".joint-element")).toHaveCount(6);
    const bounds = await diagram.boundingBox();
    for (const node of await diagram.locator(".joint-element").all()) {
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
  const context = await browser.newContext({javaScriptEnabled: false});
  try {
    const page = await context.newPage();
    await page.goto(new URL("en-GB/", baseURL).href);
    await expect(page.locator("#get-started")).toContainText("No cloud connection or real recovery.");
    await expect(page.locator("#recovery-story")).toContainText("Orders are interrupted");
    await expect(page.locator('#recovery-story a[href="https://lens.stormharbor.io"]')).toBeVisible();
  } finally { await context.close(); }
});


test("optional diagram failure retains accessible step inspection", async ({page, baseURL}) => {
  const messages = JSON.parse(await readFile("messages/en-GB.json", "utf8"));
  await page.goto(new URL("en-GB/", baseURL).href);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("storm_harbor_locale"))).toBe("en-GB");
  const diagram = page.getByTestId("recovery-diagram");
  await expect(diagram.locator("svg")).toHaveCount(0);
  // React is hydrated; block only subsequent optional chunks before scrolling.
  await page.route("**/_next/static/chunks/**", route => route.abort());
  await page.locator("#recovery-story").scrollIntoViewIfNeeded();
  await expect(page.getByRole("status")).toHaveText(messages.business.unavailable);
  await page.locator("#recovery-story").getByRole("button", {name: /Customer orders$/}).click();
  await expect(page.getByTestId("business-impact")).toContainText(messages.business.serviceDetail);
  await expect(page.locator('#recovery-story a[href="https://lens.stormharbor.io"]')).toBeVisible();
});
