# Storm Harbor

Public product website and transitional authentication/BFF scaffold for
**Storm Harbor**, an open-source declarative multicloud recovery project.

The separate [Harbor Lens demo](https://lens.stormharbor.io) is publicly available
with synthetic data. This repository does not run visitor recovery operations.

## Requirements

- Node.js 26.6.0
- Yarn 4.18.0 with Plug'n'Play

## Development

```bash
nvm use
yarn install
yarn dev
```

The app is built with Next.js 16, React 19, Tailwind CSS 4, and `next-intl`.
All twenty-five supported public locales live under `messages/` and are validated
for key and interpolation parity during `yarn check`. Public copy is translated;
new locales retain English fallback for the transitional authenticated scaffold,
which is excluded from the static website and is not qualified by these checks.

## Product direction and runtime boundary

Storm Harbor is designed for any organization and private projects. AWS, Azure,
DigitalOcean, Oracle Cloud and GCP integrate through provider adapters; optional
project-owned AI/RAG/CLI keeps knowledge under the project's control. Versioned
YAML drives the guided journey and extensible resources/controllers.

**Go 1.26.x is the official language/release line for runtime applications,
APIs, controllers/operators, agents, CLIs and SDKs.** The current Next.js
authentication/BFF is a transitional scaffold awaiting a behavior-preserving Go
migration. The public static website uses browser HTML/CSS/JavaScript and
frontend build tools, with no Node.js production server. Production recovery
adapters and the recovery executor are not implemented yet. The separate offline
Go CLI alpha validates example manifests; it does not provision or restore.

Technical documentation remains in English. See the
[platform contract](https://storm-harbor.github.io/storm-harbor-control-plane/architecture/platform-contract/).

## Public website and GitHub Pages

```bash
yarn build:website
yarn check:website
```

`website/app` exposes only the public locale pages and reuses the existing design
and translations. The export at `website/out` contains twenty-five locale directories,
a language-selecting root entry point, assets, a 404 page, robots and sitemap.
Explicit locale URLs retain the chosen language. Authentication APIs, login and
customer console routes are excluded; sign-in links are hidden in this build.

The language selector shows native language names, supports keyboard navigation
and scrolls within the viewport. Arabic, Hebrew and Urdu use right-to-left layout.
`zh-Hans` denotes Simplified Chinese; browser matching respects script, so a
Traditional Chinese preference does not implicitly select Simplified Chinese.
Hindi, Hebrew, Urdu and Afrikaans are the owner-authorized choices for the
country/region requests. Technical documentation stays in English.

`PAGES_BASE_PATH` selects the repository subpath (empty for the custom domain), and
`WEBSITE_URL` sets the absolute HTTPS site URL. The Website workflow validates the
public export on pull requests and pushes to `develop` and `master`. A manual
dispatch only runs validation. Production stays on GitHub Pages.

### Publish a qualified website

1. Merge the reviewed issue PR into `develop` manually. Confirm the integrated
   checks and independent qualification of that revision. Review and manually
   merge the separate promotion PR from `develop` to `master`.
2. The protected master push builds and tests the production export once.
   Only this push stages a Pages artifact. The build has no deployment access.
3. The `website-quality` job waits for an independent approval matching this
   repository, branch, revision, run and attempt. It uses short-lived read
   access and the dedicated website App to record a public pass. Neither
   the verifier nor the deployment job runs repository code.
4. Pages deploys the same artifact automatically after checking the App author,
   attempt and current protected head. A missing, invalid or expired approval
   stops publication. Retry by rerunning **all** jobs for the current push.
   Each attempt requires a fresh approval. Cancel pending runs to withdraw
   approval. Rollback uses a reviewed revert and fresh qualification.
5. Check the Pages revision, https://stormharbor.io/, all 25 locales, captions,
   film seeking, contact links and the absence of private routes.

Administrators must restrict both environments to protected `master`, configure
the read-only receipt and App bindings, and verify both before setting the
repository variable `PAGES_GATE_ENABLED` to `true`. With it unset, validation
still runs and publishing is disabled. Never put credentials into variables.

For `stormharbor.io`, configure the Pages custom domain after DNS points to
GitHub. The apex needs GitHub Pages A records (`185.199.108.153`,
`185.199.109.153`, `185.199.110.153`, `185.199.111.153`) or a supported equivalent;
`www` can CNAME to `storm-harbor.github.io`. Domain verification TXT alone does
not provide website routing. Keep credentials and private data out of the
static site.

## Contact

The public `#contact` section asks which service needs to recover first and
how quickly. The visitor can open a draft in their own email application or
copy `hello@stormharbor.io`. The address and email link work without
JavaScript. The website sends no messages and collects no payment details.

## Public terminology

Use **Disaster Recovery**, **Open Source** and **Control Plane** in all website
locales. Preserve product names, provider names, the licence name and technical
identifiers. Use the English terms *runbook* and *backup* with local grammar
and pair RTO and RPO with explanations in the reader’s language. Translate
ordinary verbs, descriptions and actions, including recovery of a service.
The hero illustration uses synthetic data. Its four example resource labels
and Readiness checks stay in English. Its surrounding text is localised.
Keep the hero label “Open Source Disaster Recovery and Cybersecurity” in
English across all locales.

`yarn check:locales` checks terminology by message key. The static check also
checks product names and Open Source in the film captions. The first and third
scenes use the Disaster Recovery heading. Keep narration in the local language.

## Localized presentation

The homepage links to a film timed to the narration in the current locale.
Scene lengths vary by language and follow the end of each spoken passage.
Opening the film mounts a native player with controls and a selectable
WebVTT caption track. A keyboard-accessible link over the final slide’s
email opens the same draft as the contact section. It remains available
after playback and disappears on rewind. The link belongs to the web player,
so standalone MP4 files only display the address. When replacing a film,
check its email position and update `contactStart` in
`components/PresentationVideo.tsx` to match the new cut.
Closing the dialog releases the media. With JavaScript disabled, the link
opens the MP4 directly. No film is requested on initial navigation.

Each locale requires a matching `public/films/<locale>.mp4` and
`public/films/<locale>.vtt`. Use the 10-scene cut with two timed cues per
scene. The film illustrates the intended recovery workflow. The live Lens
demo uses synthetic data and automated recovery remains in development.

## Business narrative and interactive recovery story

The homepage leads to the canonical Lens demo from desktop/mobile navigation,
the hero, interactive story, availability cards and closing section. It explains
service continuity, recovery priorities, dependencies, adoption and current
availability in all 25 locales. See [positioning and primary research](docs/product-positioning.md).

The cybersecurity section introduces a planned review that can run on its
own or alongside a recovery exercise. Its dialog explains eight assessment
areas and distinguishes evidence coverage from safety. The site collects
no assessment data. The decorative campus image loads on demand from the
static export. The lighthouse, existing demo and films retain their roles.

The order flow compares normal operation, a regional outage and an isolated
recovery rehearsal. All three outcomes stay visible. Selecting a scenario
highlights the relevant step. Each of the six illustrated steps is a native
button. The diagram uses three columns on wide screens and two on phones.
Step details remain available if JointJS Core 4.3.5 fails to load. All data,
statuses and objectives are illustrative. No credentials or infrastructure
operations are involved. JointJS Core is free under MPL-2.0; its unmodified
license and source location are exported in `/third-party-notices.txt`. JointJS+
is not included.

```bash
yarn test:website
```

Browser acceptance runs against the public static output, including localization,
scenario/step selection, keyboard use, responsive layouts, optional-diagram
failure and demo navigation. External navigation stubs do not qualify the Lens
application itself. No coverage qualification is claimed for the transitional
application.

## Transitional application surfaces

- `/[locale]`: public product website;
- `/[locale]/login`, `/register`, `/verify-email`, and `/mfa`: identity flows;
- `/[locale]/console`: authenticated control-plane experience;
- `/api/auth/*`: backend-for-frontend routes for `api-auth`.

Configure the server-only authentication endpoint through `AUTH_API_URL`; see
`.env.example`. Credentials are proxied to `api-auth`. Access tokens and MFA
challenge identifiers are kept in `HttpOnly` cookies and are never written to
browser storage.

The current console overview contains clearly labelled sample data while the
Storm Harbor runtime APIs are being introduced. Cookie presence in the proxy is
only a navigation gate. Every future BFF route that exposes customer data or
performs recovery work must independently verify the session, tenant,
permission, and applicable policy.
