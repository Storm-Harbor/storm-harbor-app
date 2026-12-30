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

## Expanded impact model and research basis

The optional cost panel records affected employees, fully loaded hourly pay
(salary, employer charges and benefits), percentage productivity lost, additional
recovery/supplier expenses per affected operating hour, extra overtime/backlog
expenses per affected operating hour, and one-off incident expenses. Blank
inputs mean **not estimated**, not evidence of no impact. A workforce estimate
requires all three workforce fields. Zero is accepted explicitly.

For affected operating hours h:

- Idle workforce allocation = employees × loaded hourly pay × productivity loss / 100 × h.
- Additional expenses = (recovery hourly expenses + overtime hourly expenses) × h + one-off expenses.
- Expanded exposure = exposed gross revenue + additional expenses.

The workforce allocation is shown separately, not added to gross revenue:
ordinary payroll is an existing expense and a proxy for idle capacity, not an
independent incremental cash loss. Only additional expenditure belongs in the
extra-cost inputs; do not enter the same payroll, invoice or rework twice.
Revenue exposure may include delayed rather than permanently lost sales. This is
an illustrative exposure model, not an accounting loss, profit or insurance claim.

Rates are constant over affected operating hours. These are not elapsed recovery
hours or a timetable for individual responders. One-off expenses apply once per
scenario at the same amount, so they cancel in the hypothetical 8-to-1-hour
comparison. Actual contract/SLA thresholds, regulatory penalties, reputational
harm and churn need business-specific assessment; no industry-average multiplier
or automatic penalty is invented. Visitor estimates of applicable contract fees,
data restoration or rework may be included in the one-off field.

The compact form keeps optional fields collapsed. Every scenario has an
expandable revenue/extra-cost/workforce breakdown. Print expands those details
and the methodology notes, even when collapsed on screen.

Sources consulted on 2026-12-30:

- [Ready.gov Business Impact Analysis worksheet, hosted by Oregon.gov](https://www.oregon.gov/delc/Documents/delc-ready-business-impact-analysis-worksheet.pdf): revenue/cash-flow disruption, overtime, outsourcing, expedited expenses, contractual and customer impacts.
- [NIST SP 800-184, Guide for Cybersecurity Event Recovery](https://doi.org/10.6028/NIST.SP.800-184): recovery resources and labor, productivity and business disruption, and consequential impacts.

These sources support the categories to consider, not this calculator's chosen
linear equations, parameters or a recovery-performance claim.
