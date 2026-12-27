import assert from "node:assert/strict";
import {readFile, readdir} from "node:fs/promises";
import {resolve} from "node:path";
import {locales} from "../i18n/config.ts";

// Compare identifiers by code unit, independently of the runner's locale.
function compareNames(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function flatten(value, prefix = "") {
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return child && typeof child === "object" && !Array.isArray(child)
      ? Object.entries(flatten(child, path)) : [[path, child]];
  }));
}
const files = (await readdir("messages")).filter(name => name.endsWith(".json") && !name.startsWith("._"));
assert.deepEqual(files.sort(compareNames), locales.map(code => `${code}.json`).sort(compareNames), "Configured locales and catalogs must match.");
const catalogs = await Promise.all(locales.map(async locale => [
  locale, flatten(JSON.parse(await readFile(resolve("messages", `${locale}.json`), "utf8")))
]));
const [referenceLocale, reference] = catalogs[0];
const keys = Object.keys(reference).sort(compareNames);
const placeholders = text => [...text.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)(?:\s*[,}])/g)].map(match => match[1]).sort(compareNames);
for (const [locale, catalog] of catalogs) {
  assert.deepEqual(Object.keys(catalog).sort(compareNames), keys, `${locale}: catalog keys`);
  for (const key of keys) {
    assert.ok(typeof catalog[key] === "string" && catalog[key].trim(), `${locale}:${key}: non-empty text required`);
    assert.deepEqual(placeholders(catalog[key]), placeholders(reference[key]), `${locale}:${key}: interpolation parity`);
    assert.ok(!/iot\.?erax/i.test(catalog[key]), `${locale}:${key}: corporate reference`);
  }
}
// Match the public terminology in the same context as the reference locale.
// Native articles, word order, suffixes and explanations may differ.
const fixedTerms = [
  "Storm Harbor", "Harbor Lens", "Disaster Recovery", "Open Source", "Control Plane",
  "Apache License 2.0", "RTO", "RPO", "SRE", "API", "OIDC", "RAG", "CLI", "YAML",
  "Go", "CRD", "Kubernetes", "Terraform", "GitOps", "Git", "GitHub", "GitHub App",
  "AWS", "Azure", "DigitalOcean", "OCI", "GCP", "PostgreSQL",
];
const publicKeys = keys.filter(key => !/^(auth|console|language)\./.test(key));
const required = publicKeys.map(key => [key, fixedTerms.filter(term => reference[key].includes(term))]);
for (const [locale, catalog] of catalogs) {
  assert.equal(catalog["nav.openSource"], "Open Source", locale);
  assert.equal(catalog["hero.eyebrow"], "Open Source Disaster Recovery and Cybersecurity", locale);
  for (const [key, terms] of required) {
    for (const term of terms) {
      assert.ok(catalog[key].includes(term), `${locale}:${key}: expected ${term}`);
    }
  }
  for (const key of ["hero.eyebrow", "footer.openSource"]) {
    assert.ok(["Disaster Recovery", "Open Source"].every(term => catalog[key].includes(term)), `${locale}:${key}`);
  }
  for (const key of ["problem.title", "audience.sreBody"]) {
    assert.match(catalog[key], /runbooks?/i, `${locale}:${key}`);
  }
  assert.match(catalog["business.faqOneQ"], /backups?/i, locale);
  for (const field of ["checks", "workloads", "backup", "database", "secret"]) {
    const key = `lensPanel.${field}`;
    assert.equal(catalog[key], reference[key], `${locale}:${key}: technical label`);
  }
}
console.log(`${locales.length} locale catalogs match ${referenceLocale} (${keys.length} keys), including interpolation and public terminology.`);
