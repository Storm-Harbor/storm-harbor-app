import assert from "node:assert/strict";
import {access, readdir, readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {localeDirection, locales} from "../i18n/config.ts";

const output = resolve(import.meta.dirname, "../website/out");
const files = await readdir(output, {recursive: true});
assert.ok(!files.some(file => file.split(/[/\\]/).some(part => part.startsWith("._"))), "filesystem metadata must not be published");
assert.ok(files.includes("index.html"), "root language entry point must exist");
assert.ok(files.includes("404.html"), "unknown routes must have a real 404 page");
assert.ok(files.includes("sitemap.xml"));
assert.ok(files.includes("robots.txt"));
assert.ok(files.includes(".nojekyll"));
assert.ok(files.includes("third-party-notices.txt"), "JointJS license must accompany the static bundle");
assert.ok(!files.some(file => /(^|[/\\])(api|console|login|register|mfa|verify-email)([/\\.]|$)/.test(file)), "private and authentication routes must not be exported");
for (const locale of locales) {
  const html = await readFile(resolve(output, locale, "index.html"), "utf8");
  assert.ok(html.includes(`lang="${locale}"`), `${locale}: language must match the URL`);
  assert.ok(html.includes(`dir="${localeDirection(locale)}"`), `${locale}: reading direction must match the language`);
  assert.ok(!/iot\.?erax|ioterax\.com/i.test(html), `${locale}: corporate attribution must not be exported`);
  for (const alternate of locales) {
    assert.ok(html.includes(`hrefLang="${alternate}"`) || html.includes(`hreflang="${alternate}"`), `${locale}: missing alternate ${alternate}`);
  }
  assert.ok(html.includes('href="https://lens.stormharbor.io"'), `${locale}: canonical Lens demo link must be rendered`);
  assert.equal(html.match(/href="mailto:[^"]*"/g)?.join(" "), 'href="mailto:hello@stormharbor.io"', `${locale}: expected only the public contact address`);
  for (const section of ["recovery-story", "get-started", "questions"]) {
    assert.ok(html.includes(`id="${section}"`), `${locale}: missing product journey ${section}`);
  }
  assert.ok(html.includes("Storm Harbor") && html.includes("DigitalOcean"), `${locale}: product and multicloud content must be rendered`);
  assert.ok(!/href="[^"]*\/(login|console)(\/|\")/.test(html), `${locale}: public site must not advertise unavailable authentication`);
  for (const match of html.matchAll(/(?:src|href)="([^"?#]+)(?:\?[^"#]*)?(?:#[^"]*)?"/g)) {
    const pathname = match[1];
    if (!pathname.includes("/_next/") && !pathname.endsWith("/logo.png")) continue;
    const asset = pathname.slice(pathname.indexOf("/_next/") >= 0 ? pathname.indexOf("/_next/") + 1 : pathname.lastIndexOf("/") + 1);
    await access(resolve(output, decodeURIComponent(asset)));
  }
}
console.log(`Validated ${locales.length} public locales, assets, entry point and exclusion of authenticated routes.`);
