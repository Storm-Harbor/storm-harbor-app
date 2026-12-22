import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {test} from "node:test";
import {fileURLToPath} from "node:url";
import {localeDirection, locales, matchBrowserLocale} from "../i18n/config.ts";

test("catalog parity ignores order but preserves repeated interpolation names", t => {
  const cwd = mkdtempSync(join(tmpdir(), "storm-locales-"));
  t.after(() => rmSync(cwd, {recursive: true, force: true}));
  cpSync(new URL("../messages/", import.meta.url), join(cwd, "messages"), {recursive: true});
  const script = fileURLToPath(new URL("../scripts/check-locale-parity.mjs", import.meta.url));
  const check = () => spawnSync(process.execPath, [script], {cwd, encoding: "utf8"});
  const target = locales.at(-1);
  const path = code => join(cwd, "messages", `${code}.json`);
  for (const code of locales) {
    const catalog = JSON.parse(readFileSync(path(code), "utf8"));
    catalog.meta.title = code === target ? "{z} {a} {z}" : "{a} {z} {z}";
    writeFileSync(path(code), JSON.stringify(Object.fromEntries(Object.entries(catalog).reverse())));
  }
  const accepted = check();
  assert.equal(accepted.status, 0, accepted.stderr);
  const catalog = JSON.parse(readFileSync(path(target), "utf8"));
  catalog.meta.title = "{z} {a}";
  writeFileSync(path(target), JSON.stringify(catalog));
  assert.match(check().stderr, /meta\.title: interpolation parity/);
  delete catalog.meta.title;
  writeFileSync(path(target), JSON.stringify(catalog));
  assert.match(check().stderr, /catalog keys/);
});

test("browser language selection preserves script and accepts canonical language aliases", () => {
  const cases = {
    "zh": "zh-Hans", "zh-CN": "zh-Hans", "zh-SG": "zh-Hans", "zh-Hans": "zh-Hans",
    "zh-TW": null, "zh-HK": null, "zh-Hant": null,
    "iw-IL": "he-IL", "he": "he-IL", "ur": "ur-PK", "ar-EG": "ar",
    "uk": "uk-UA", "et": "et-EE", "pl": "pl-PL", "bg": "bg-BG", "hi": "hi-IN",
    "ja": "ja-JP", "af": "af-ZA", "ko": "ko-KR", "tr": "tr-TR", "id": "id-ID", "vi": "vi-VN",
    "pt-BR": "pt-BR", "fr-CA": "fr-FR", "en-AU": "en-GB", "invalid_locale": null,
  };
  for (const [requested, expected] of Object.entries(cases)) {
    assert.equal(matchBrowserLocale(requested), expected, requested);
  }
});

test("Arabic, Hebrew and Urdu use right-to-left presentation independently of other locales", () => {
  for (const locale of ["ar", "ar-EG", "he-IL", "ur-PK"]) assert.equal(localeDirection(locale), "rtl");
  for (const locale of ["en-GB", "hi-IN", "zh-Hans", "ja-JP", "af-ZA", "uk-UA"]) assert.equal(localeDirection(locale), "ltr");
});
