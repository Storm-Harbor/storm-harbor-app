import {useTranslations} from "next-intl";
import {Brand} from "./Brand";
import {GraphBackground} from "./GraphBackground";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CodeIcon,
  FileCheckIcon,
  FingerprintIcon,
  GaugeIcon,
  GithubIcon,
  LayersIcon,
  MailIcon,
  NetworkIcon,
  RouteIcon,
  ShieldCheckIcon,
} from "./Icons";
import {RecoveryStory} from "./RecoveryStory";
import {publicLinks} from "@/lib/public-links";
import {HeroScenarios} from "./HeroScenarios";

const githubUrl = publicLinks.github;
const docsUrl = publicLinks.docs;
const licenseUrl = "https://www.apache.org/licenses/LICENSE-2.0";

function SectionHeading({eyebrow, title, body, align = "left"}: {eyebrow: string; title: string; body?: string; align?: "left" | "center"}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <div className="section-eyebrow">{eyebrow}</div>
      <h2 className="section-title mt-5">{title}</h2>
      {body && <p className="section-body mt-5">{body}</p>}
    </div>
  );
}

export function HomePage() {
  const t = useTranslations();

  const capabilityCards = [
    {number: "01", icon: NetworkIcon, title: t("capabilities.discoverTitle"), body: t("capabilities.discoverBody"), tag: "FSoT"},
    {number: "02", icon: GaugeIcon, title: t("capabilities.proveTitle"), body: t("capabilities.proveBody"), tag: "RTO / RPO"},
    {number: "03", icon: RouteIcon, title: t("capabilities.orchestrateTitle"), body: t("capabilities.orchestrateBody"), tag: "DAG + gates"},
  ];
  const principles = [
    {icon: LayersIcon, title: t("principles.federatedTitle"), body: t("principles.federatedBody")},
    {icon: FingerprintIcon, title: t("principles.identityTitle"), body: t("principles.identityBody")},
    {icon: ShieldCheckIcon, title: t("principles.closedTitle"), body: t("principles.closedBody")},
    {icon: FileCheckIcon, title: t("principles.evidenceTitle"), body: t("principles.evidenceBody")},
  ];
  const audiences = [
    ["01", t("audience.platformTitle"), t("audience.platformBody")],
    ["02", t("audience.sreTitle"), t("audience.sreBody")],
    ["03", t("audience.riskTitle"), t("audience.riskBody")],
    ["04", t("audience.leadersTitle"), t("audience.leadersBody")],
  ];

  return (
    <main className="overflow-hidden bg-[#111820] text-slate-300">
      <section className="hero-section relative flex items-center overflow-hidden border-b border-white/10 pt-[72px] lg:min-h-[860px]">
        <div className="pointer-events-none absolute inset-0 opacity-70"><GraphBackground /></div>
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div className="hero-glow pointer-events-none absolute inset-0" />

        <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[.93fr_1.07fr] lg:gap-8 lg:px-12 lg:py-24">
          <div className="relative z-10 min-w-0 max-w-[680px]">
            <div className="mb-8 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-sm border border-blue-400/20 bg-blue-400/[0.07] px-3 py-2">
              <span className="status-pulse size-1.5 rounded-full bg-blue-400" />
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-blue-300">{t("hero.eyebrow")}</span>
              <span className="hidden h-3 w-px bg-blue-300/20 sm:block" />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">{t("hero.status")}</span>
            </div>

            <h1 className="max-w-[12ch] text-[clamp(3.6rem,7.3vw,7.2rem)] font-semibold leading-[.9] tracking-[-0.075em] text-white">
              {t("hero.title")} <span className="text-gradient-blue">{t("hero.titleAccent")}</span>
            </h1>
            <p className="hero-business-value mt-7 max-w-[39ch] border-s-2 border-blue-400 ps-4 text-pretty text-lg font-medium leading-snug text-white sm:ps-5 sm:text-2xl">
              {t("hero.businessValue")}
            </p>
            <p className="mt-5 max-w-[620px] text-base leading-relaxed text-slate-400 sm:text-lg">
              {t("hero.body")}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="button button-primary h-13 px-6">
                {t("business.demo")}<ArrowRightIcon className="size-4" />
              </a>
              <a href={githubUrl} target="_blank" rel="noreferrer" className="button button-ghost h-13 px-6">
                <GithubIcon className="size-4" />{t("hero.secondaryCta")}
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><CheckIcon className="size-3.5 text-blue-400" />Apache 2.0</span>
              <span className="flex items-center gap-1.5"><CheckIcon className="size-3.5 text-blue-400" />{t("hero.cloudAgnostic")}</span>
              <span className="flex items-center gap-1.5"><CheckIcon className="size-3.5 text-blue-400" />{t("hero.noLockIn")}</span>
            </div>
          </div>

          <HeroScenarios />
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#151e28]" aria-label={t("integrations.label")}>
        <div className="mx-auto grid max-w-[1440px] sm:grid-cols-[1.1fr_2.9fr] lg:grid-cols-[.8fr_4.2fr]">
          <div className="flex items-center border-b border-white/10 px-5 py-5 sm:border-b-0 sm:border-r sm:px-8 lg:px-12">
            <span className="font-mono text-[9px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-slate-500">{t("integrations.label")}</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-y divide-white/10 sm:grid-cols-4 lg:grid-cols-8">
            {["AWS", "Azure", "DigitalOcean", "Oracle Cloud", "GCP", "Terraform", "Kubernetes", "GitHub"].map((name) => (
              <div key={name} className="flex min-h-16 items-center justify-center px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:min-h-20">
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell border-b border-white/10 bg-[#151e28]">
        <SectionHeading eyebrow={t("platform.eyebrow")} title={t("platform.title")} body={t("platform.status")} />
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {[
            {icon: ShieldCheckIcon, title: t("platform.privateTitle"), body: t("platform.privateBody")},
            {icon: NetworkIcon, title: t("platform.aiTitle"), body: t("platform.aiBody")},
            {icon: CodeIcon, title: t("platform.declarativeTitle"), body: t("platform.declarativeBody")},
          ].map(({icon: Icon, title, body}) => (
            <article key={title} className="border-t border-blue-400/40 pt-6">
              <Icon className="size-6 text-blue-400" />
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">{title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-400">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="product" className="section-shell border-b border-white/10 bg-[#f4f6f8] text-[#1d232a]">
        <div className="grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-24">
          <div>
            <div className="section-eyebrow text-blue-700">{t("problem.eyebrow")}</div>
            <h2 className="mt-5 max-w-[13ch] text-[clamp(2.5rem,5vw,5.2rem)] font-semibold leading-[.96] tracking-[-0.06em] text-[#151a20]">
              {t("problem.title")}
            </h2>
          </div>
          <div className="flex flex-col justify-end lg:pb-1">
            <p className="max-w-3xl text-xl leading-relaxed text-slate-600 sm:text-2xl sm:leading-relaxed">{t("problem.body")}</p>
            <blockquote className="mt-10 border-l-4 border-blue-600 pl-6 text-xl font-semibold leading-snug tracking-[-0.025em] text-slate-900 sm:text-2xl">
              {t("problem.question")}
            </blockquote>
          </div>
        </div>
      </section>

      <RecoveryStory />

      <section id="capabilities" className="section-shell border-b border-white/10 bg-[#111820]">
        <SectionHeading eyebrow={t("business.planned")} title={t("capabilities.title")} body={t("capabilities.body")} />
        <div className="mt-16 grid gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 lg:grid-cols-3">
          {capabilityCards.map(({number, icon: Icon, title, body, tag}) => (
            <article key={number} className="capability-card group relative bg-[#151e28] p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-600">/{number}</span>
                <Icon className="size-7 text-blue-400 transition-transform duration-300 group-hover:-translate-y-1" />
              </div>
              <h3 className="mt-14 text-2xl font-semibold tracking-[-0.035em] text-white">{title}</h3>
              <p className="mt-4 min-h-24 text-sm leading-7 text-slate-400">{body}</p>
              <div className="mt-8 border-t border-white/10 pt-4 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-blue-300">{tag}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell border-b border-white/10 bg-[#151e28]">
        <SectionHeading eyebrow={t("business.planned")} title={t("business.outcomesTitle")} />
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {["One", "Two", "Three"].map((number, index) => (
            <article key={number} className="border-t border-blue-400/40 pt-6">
              <span className="font-mono text-xs text-blue-300">0{index + 1}</span>
              <h3 className="mt-6 text-xl font-semibold text-white">{t(`business.outcome${number}Title`)}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-400">{t(`business.outcome${number}Body`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="architecture" className="section-shell relative border-b border-white/10 bg-[#f4f6f8] text-[#1d232a]">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <SectionHeading eyebrow={t("business.planned")} title={t("architecture.title")} body={t("architecture.body")} align="center" />

          <div className="architecture-flow mt-16 grid gap-4 lg:grid-cols-[1fr_40px_1.2fr_40px_1fr_40px_1fr] lg:items-stretch lg:gap-0">
            {[
              {index: "01", title: t("architecture.sourcesTitle"), body: t("architecture.sourcesBody"), meta: "GitHub · TF · cloud · K8s"},
              {index: "02", title: t("architecture.controlTitle"), body: t("architecture.controlBody"), meta: "inventory · graph · policy"},
              {index: "03", title: t("architecture.recoverTitle"), body: t("architecture.recoverBody"), meta: "DAG · gates · cleanup"},
              {index: "04", title: t("architecture.proofTitle"), body: t("architecture.proofBody"), meta: "SHA-256 · KMS · WORM"},
            ].map((step, index) => (
              <div className="contents" key={step.index}>
                <article className={`architecture-card ${index === 1 ? "architecture-card-primary" : ""}`}>
                  <span className="font-mono text-[9px] opacity-50">/{step.index}</span>
                  <h3 className="mt-12 text-xl font-semibold tracking-[-0.03em]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 opacity-70">{step.body}</p>
                  <div className="mt-8 border-t border-current/10 pt-3 font-mono text-[8px] uppercase tracking-wider opacity-60">{step.meta}</div>
                </article>
                {index < 3 && (
                  <div className="flex items-center justify-center text-blue-600 lg:rotate-0">
                    <ArrowRightIcon className="size-5 rotate-90 lg:rotate-0" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-3 rounded-sm border border-blue-600/20 bg-blue-600/[0.06] px-5 py-4 text-center text-xs font-semibold text-blue-800">
            <ShieldCheckIcon className="size-5 shrink-0" />{t("architecture.outside")}
          </div>
        </div>
      </section>

      <section className="section-shell border-b border-white/10 bg-[#111820]">
        <SectionHeading eyebrow={t("business.planned")} title={t("principles.title")} body={t("principles.body")} />
        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({icon: Icon, title, body}) => (
            <article key={title} className="border-t border-blue-400/50 pt-6">
              <Icon className="size-6 text-blue-400" />
              <h3 className="mt-8 text-lg font-semibold tracking-tight text-white">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell border-b border-white/10 bg-[#151e28]">
        <div className="grid gap-16 lg:grid-cols-[.72fr_1.28fr] lg:gap-24">
          <SectionHeading eyebrow={t("audience.eyebrow")} title={t("audience.title")} body={t("audience.body")} />
          <div>
            {audiences.map(([number, title, body]) => (
              <article key={number} className="group grid gap-4 border-t border-white/10 py-7 sm:grid-cols-[48px_.7fr_1.3fr] sm:items-start">
                <span className="font-mono text-[9px] text-blue-400">/{number}</span>
                <h3 className="text-lg font-semibold tracking-tight text-white">{title}</h3>
                <p className="text-sm leading-6 text-slate-400">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="get-started" className="section-shell border-b border-white/10 bg-[#111820]">
        <SectionHeading eyebrow={t("business.now")} title={t("business.availableTitle")} body={t("business.availableBody")} />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {[
            {title: "lensTitle", body: "lensBody", status: "now", link: publicLinks.lens, cta: "demo"},
            {title: "cliTitle", body: "cliBody", status: "now", link: publicLinks.cli, cta: "cli"},
            {title: "runtimeTitle", body: "runtimeBody", status: "later", link: publicLinks.roadmap, cta: "roadmap"},
          ].map(card => <article key={card.title} className="flex flex-col rounded border border-white/10 bg-[#151e28] p-7">
            <span className="font-mono text-[10px] uppercase tracking-wider text-blue-300">{t(`business.${card.status}`)}</span>
            <h3 className="mt-5 text-xl font-semibold text-white">{t(`business.${card.title}`)}</h3>
            <p className="mb-7 mt-4 flex-1 text-sm leading-7 text-slate-400">{t(`business.${card.body}`)}</p>
            <a href={card.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-200 hover:text-white">{t(`business.${card.cta}`)}<ArrowUpRightIcon className="size-4 shrink-0" /></a>
          </article>)}
        </div>
        <div className="mt-20 border-t border-white/10 pt-12">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-white">{t("business.adoptTitle")}</h2>
          <ol className="mt-10 grid gap-8 lg:grid-cols-3">
            {["One", "Two", "Three"].map((number, index) => <li key={number} className="border-s border-blue-400/40 ps-6">
              <span className="font-mono text-xs text-blue-300">0{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-white">{t(`business.adopt${number}Title`)}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">{t(`business.adopt${number}Body`)}</p>
            </li>)}
          </ol>
        </div>
      </section>

      <section id="questions" className="section-shell border-b border-white/10 bg-[#151e28]">
        <h2 className="section-title">{t("business.faqTitle")}</h2>
        <div className="mt-10 max-w-4xl">
          {["One", "Two", "Three"].map(number => <details key={number} className="border-t border-white/10 py-6">
            <summary className="cursor-pointer text-lg font-semibold text-white">{t(`business.faq${number}Q`)}</summary>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-400">{t(`business.faq${number}A`)}</p>
          </details>)}
        </div>
      </section>

      <section id="open-source" className="relative overflow-hidden border-b border-white/10 bg-blue-600 text-white">
        <div className="open-source-lines pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1440px] gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_.9fr] lg:px-12 lg:py-32">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-blue-100">{t("openSource.eyebrow")}</div>
            <h2 className="mt-5 max-w-[14ch] text-[clamp(2.8rem,5.5vw,5.8rem)] font-semibold leading-[.94] tracking-[-0.065em]">{t("openSource.title")}</h2>
          </div>
          <div className="flex flex-col justify-end">
            <p className="max-w-2xl text-lg leading-8 text-blue-50">{t("openSource.body")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={githubUrl} target="_blank" rel="noreferrer" className="button button-light h-12 px-5">
                <GithubIcon className="size-4" />{t("openSource.githubCta")}<ArrowUpRightIcon className="size-4" />
              </a>
              <a href={licenseUrl} target="_blank" rel="noreferrer" className="button border border-white/25 bg-transparent h-12 px-5 text-white hover:bg-white/10">
                <CodeIcon className="size-4" />Apache 2.0
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-[#0d131a]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 text-center sm:px-8 sm:py-28 lg:px-12">
          <div className="mx-auto mb-8 flex size-14 items-center justify-center rounded-full border border-blue-400/30 bg-blue-400/10">
            <ShieldCheckIcon className="size-7 text-blue-400" />
          </div>
          <h2 className="mx-auto max-w-[15ch] text-[clamp(2.5rem,5vw,5rem)] font-semibold leading-[.98] tracking-[-0.06em] text-white">{t("finalCta.title")}</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-400">{t("finalCta.body")}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="button button-primary h-13 px-6">{t("business.demo")}<ArrowUpRightIcon className="size-4" /></a>
            <a href={docsUrl} target="_blank" rel="noreferrer" className="button button-ghost h-13 px-6">{t("finalCta.docs")}</a>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-blue-600 bg-[#0a0f14]">
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Brand />
              <p className="mt-5 max-w-md text-xs leading-6 text-slate-500">{t("footer.tagline")}</p>
              <a href={`mailto:${publicLinks.email}`} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-blue-300 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400">
                <MailIcon className="size-4" />
                <bdi dir="ltr">{publicLinks.email}</bdi>
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-400">
              <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="hover:text-white">{t("business.demo")}</a>
              <a href={docsUrl} target="_blank" rel="noreferrer" className="hover:text-white">{t("nav.docs")}</a>
              <a href={`${docsUrl}community/sponsorship/`} target="_blank" rel="noreferrer" className="hover:text-white">{t("nav.support")}</a>
              <a href={githubUrl} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
              <a href={licenseUrl} target="_blank" rel="noreferrer" className="hover:text-white">Apache 2.0</a>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-5 font-mono text-[9px] uppercase tracking-wider text-slate-600 sm:flex-row sm:justify-between">
            <span>© 2026 Storm Harbor</span>
            <span>{t("footer.openSource")}</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
