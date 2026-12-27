# Product positioning and public demo

The product website addresses engineering and business owners responsible for service continuity. Its primary conversion is exploring the live, synthetic Harbor Lens demo at <https://lens.stormharbor.io>. Secondary paths are the offline CLI guide, technical plan and public source. The contact section invites visitors to describe a service they need to recover and the time available. Visitors can copy the team address or open their own email application. The films close with the same invitation to contact the team.

## Business narrative

Start with a customer service rather than a list of supported technologies. A working application can still be unable to take orders when its database is unavailable. Dependencies, ownership, tolerable downtime and data loss belong in the recovery conversation. Infrastructure restoration alone does not demonstrate service recovery.

The interactive JointJS story presents three deliberately synthetic states: a normal service with an untested recovery path, a regional outage with a blocked database dependency, and a successful isolated rehearsal. Scenario selection is deterministic presentation state. No credentials, repositories, customer infrastructure, AI service or recovery executor are contacted. The 60-minute RTO and 15-minute RPO are example objectives, never measured outcomes, service guarantees or performance promises. Production remains unchanged in the illustrated rehearsal.

The story connects three desired outcomes to a practical adoption path: protect the service, focus recovery investment, and give technical and business owners a common view. Users define one service and objectives, version its proposed YAML journey, then prepare for future approved rehearsal and verification. The page labels future operating-model sections and repeats availability boundaries near entry points.

## Cybersecurity before an incident

The [exercise design](https://github.com/Storm-Harbor/storm-harbor-control-plane/issues/81) starts with the exposure of a service, its dependencies and its recovery path. Teams will be able to review authorized evidence independently or during a disaster recovery exercise. The review distinguishes confirmed exposure, failed safeguards and missing evidence. People decide which risks to address first, assign owners and due dates, and plan retests.

The eight questions cover identity, isolation, credentials, the software supply chain, backups, privacy, incident response and controls on a restored service. The example measures review coverage. Eight current reviews out of ten assets leave two gaps in evidence. A critical failure can still block safe recovery. The page makes no prediction about a successful attack and performs no assessment.

## Capability truth

- **Available:** public Harbor Lens demo with synthetic journeys, failure scenarios, diagrams and history. It does not connect visitor clouds or execute real recovery.
- **Available:** offline CLI alpha for validating example manifests. It does not provision, restore or execute recovery.
- **Planned:** installed GitHub App, provider adapters, external vault resolution, approved execution, private knowledge integrations and production orchestration. Mentioning a provider is roadmap scope, not tested adapter availability or portability of arbitrary backups.

Storm Harbor coordinates existing backup, infrastructure and platform tools by design. It does not claim to replace them. AI is optional and receives only explicitly allowed scope in the planned model. No customer testimonials, savings percentages, compliance certification, CNCF acceptance or production recovery claims are invented. The separate reference application is not a customer endorsement or part of this website delivery.

## Research inputs

Reviewed 2026-12-14. These primary sources inform the problem framing, not claims about implemented Storm Harbor capabilities:

- [Google Cloud disaster recovery planning](https://docs.cloud.google.com/architecture/dr-scenarios-planning-guide): treat recovery as an end-to-end process, including dependencies, restoration and cleanup. This supports a service-first story rather than a backup inventory.
- [Google Cloud recovery testing](https://docs.cloud.google.com/architecture/framework/reliability/perform-testing-for-recovery-from-failures?hl=en): exercise failures, verify recovery objectives and use findings to improve subsequent tests. The website distinguishes example targets from measured evidence.
- [AWS recovery testing guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-database-disaster-recovery/testing.html): establish business goals and recovery objectives, scope exercises, and learn from results. This informs explicit owners and bounded exercises.
- [Azure recovery plans](https://learn.microsoft.com/en-us/azure/site-recovery/recovery-plan-overview): dependencies and ordered tasks matter to application recovery. This supports a readable dependency-to-recovery journey.
- [Azure test failover](https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-test-failover-to-azure): a test and a real failover are distinct operations. Our illustration presents an isolated rehearsal, not a production failover.
- [Velero architecture](https://velero.io/docs/v1.19/how-velero-works/): Kubernetes resource and volume recovery is a tool boundary. Storm Harbor's planned service coordination is not evidence that a Velero integration exists.
- [JointJS licensing](https://www.jointjs.com/license) and [Core installation](https://docs.jointjs.com/learn/quickstart/installation/): use the free MPL-2.0 Core library, pinned to 4.3.5. No commercial JointJS+ component is included. The original license and source location accompany the static artifact at `/third-party-notices.txt`.

## Presentation and acceptance

Keep all three order outcomes visible while visitors explore the six illustrated steps. Load JointJS near the story viewport and dispose of observers and the SVG view on updates and unmount. JointJS connects the illustrations inside native buttons. The diagram follows the page’s reading direction and changes from three columns to two on narrow screens. The detail panel moves below the diagram on phones. Visitors can select steps and read their details even if JointJS fails to load. Respect reduced motion preferences.

All 25 product locales contain the same authored public keys, including Arabic, Hebrew and Urdu direction. Technical documentation remains English. Public static artifacts continue to exclude authentication, API and customer-console routes. Existing transitional authentication catalogs are not qualified by this change.

Acceptance covers all locale pages, live links as destinations, source/artifact boundaries, scenario and step inspection, resize, keyboard use, mobile navigation, optional-diagram failure, and no-JavaScript availability of the narrative. Browser navigation stubs test website behavior only; an independent HTTP probe verifies the actual Lens destination. Implementation merges into `develop`; a separate manually merged promotion to `master` is required before Pages publishes the revision.
