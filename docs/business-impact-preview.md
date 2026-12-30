# Business Impact Calculator preview

Issue: [#34](https://github.com/Storm-Harbor/storm-harbor-app/issues/34).

The homepage includes an executive calculator below the opening section and a
hero anchor linking to it. All 25 public catalogs include the new UI, including
right-to-left languages. There are no prefilled example revenues or recovery
performance claims.

## Arithmetic and privacy

Transaction mode: daily revenue = daily transactions × average ticket.
Revenue mode: daily revenue = monthly revenue / 30.
Hourly revenue = daily revenue / daily operating hours.
Scenario exposure = hourly revenue × affected operating hours (0.5, 1, 4, 8, 24).
The 8-to-1-hour comparison is hypothetical, not a recovery commitment or a
promise of actual savings. Operating hours are not elapsed clock hours; a
24-operating-hour scenario can span several days. Uniform revenue distribution
is an explicit assumption. Values remain in component memory. No analytics,
email, financial payload, browser storage or CRM request is sent by this preview.
The report can be printed or saved to PDF using the browser, on the user's device.
Demo and pilot buttons open the user's email application with a subject only.

## Local review

Use Node.js 26.6.0 and Yarn 4.18.0 PnP:

```sh
NEXT_PUBLIC_IMPACT_PREVIEW=true WEBSITE_URL=https://localhost/ yarn build:website
NEXT_PUBLIC_IMPACT_PREVIEW=true yarn test:website
node test/serve-website.mjs
```

Open `http://127.0.0.1:4173/pt-BR/#business-impact` and use the explicitly marked
local-preview button. It requests no email and does not simulate server
verification. Inputs and results reset on reload. The loopback check is an
extra guard, not an authentication mechanism.

A preview build is rejected for a non-loopback WEBSITE_URL. Normal public builds
omit the preview entry point and fail closed at the corporate access step.
Do not publish this incomplete integration: authoritative corporate access,
separate marketing consent, server-owned attribution/deduplication and downstream
CRM delivery remain acceptance dependencies. A public disabled form is not a
completed launch. No production configuration has been changed.

## Qualification

Pure-function tests cover equivalent modes, operating-hour semantics, decimal
amounts, invalid/fractional transaction counts, non-finite values, overflow,
currency suggestions and the local-preview guard. Browser tests separately check
the locked normal build and the explicitly local preview across all locales,
formatting, RTL/mobile overflow, both modes, invalid data, clearing, print and
absence of financial requests/storage. These tests do not qualify live lead
validation or CRM delivery; those require the real approved integration.
