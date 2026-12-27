"use client";

import {useEffect, useRef, useState} from "react";
import Image from "next/image";
import {useFormatter, useTranslations} from "next-intl";
import {publicLinks} from "@/lib/public-links";
import {ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CloseIcon} from "./Icons";
import {RecoveryArtwork} from "./RecoveryArtwork";
import securityCampus from "../public/security-campus-4k.webp";

const steps = ["service", "apps", "data", "target", "check", "evidence"] as const;
const scenarios = ["baseline", "outage", "rehearsal"] as const;
type Scenario = typeof scenarios[number];
type Step = typeof steps[number];
const focusStep = {baseline: "service", outage: "data", rehearsal: "check"} as const;
const states = {
  baseline: ["healthy", "healthy", "healthy", "plannedState", "plannedState", "plannedState"],
  outage: ["impacted", "impacted", "blocked", "plannedState", "blocked", "plannedState"],
  rehearsal: ["healthy", "healthy", "healthy", "verified", "verified", "verified"],
} as const;

const paths = {
  owner: "M13.7 7.5a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 1 1 8.6 0M1.9 20v-1.6a5.1 5.1 0 0 1 5.2-5h4.2 M14 16.8l2.5 2.5 5.5-6",
  baseline: "M2 12h5l3-8 4 16 3-8h5",
  outage: "M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3Z M12 9v4m0 4h.01",
  rehearsal: "M12 2 3.5 5.5V12q0 6 8.5 10 8.5-4 8.5-10V5.5Z M8.5 12l2.5 2.5 5-5",
  service: "M2 3h3l3 13h11l3-9H6 M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  apps: "M4 3.5h16q2 0 2 2v13q0 2-2 2H4q-2 0-2-2v-13q0-2 2-2ZM2 9h20M6 6.25h.1m3 0h.1M7 13h4m-4 4h9",
  data: "M4 6a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0 M4 6v12a8 3.5 0 0 0 16 0V6 M4 12a8 3.5 0 0 0 16 0",
  target: "M6 17a5 5 0 0 1-1-9.9A7 7 0 0 1 18.4 9 4.25 4.25 0 0 1 18 17M12 12v10m-4-4 4 4 4-4",
  check: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M8 12l3 3 5-6",
  evidence: "M5 2h10l4 4v16H5ZM14 2v5h5M9 11h6m-6 4h6m-6 4h3",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2",
  history: "M3 11a9 9 0 1 1 1.5 6M3 5v6h6m3-4v5l-3 3",
};

function StoryIcon({name}: {name: keyof typeof paths}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

// Route turns around the artwork so the paths never cross a step's text.
function artworkLink(shapes: typeof import("@joint/core").shapes, box: DOMRect, from: DOMRect, to: DOMRect,
  color: string, state: typeof states[Scenario][number]) {
  const turn = to.top >= from.bottom;
  const right = turn ? from.left > box.left + box.width / 2 : to.left > from.left;
  const edge = right ? box.width - 10 : 10;
  const source = {x: (right ? from.right : from.left) - box.left, y: from.top + from.height * .64 - box.top};
  const enterFromRight = turn ? right : !right;
  const target = {x: (enterFromRight ? to.right : to.left) - box.left, y: to.top + to.height * .64 - box.top};
  const blocked = state === "blocked";
  const planned = state === "plannedState";
  const link = new shapes.standard.Link({
    source, target,
    vertices: turn ? [{x: edge, y: source.y}, {x: edge, y: target.y}] : [],
    connector: {name: "rounded", args: {radius: 16}},
    attrs: {line: {
      stroke: color, strokeWidth: 1.8, strokeOpacity: planned ? .5 : .9,
      strokeDasharray: blocked ? "3 5" : planned ? "5 6" : "12 6",
      class: blocked || planned ? "flow-still" : "flow-running",
      targetMarker: {type: "none"},
    }},
  });
  link.appendLabel({
    position: {distance: .5},
    markup: [{tagName: "circle", selector: "rim"}, {tagName: "path", selector: "mark"}],
    attrs: {
      rim: {r: 8, fill: "#0b1d30", stroke: blocked ? color : "none"},
      mark: {d: blocked ? "M-3-3 3 3M3-3-3 3" : turn ? "M-4-2 0 2 4-2" : right ? "M-2-4 2 0-2 4" : "M2-4-2 0 2 4",
        fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round"},
    },
  });
  return link;
}

// Native controls own the labels, focus and hit areas. Only the connecting paths need JointJS.
function useRecoveryLinks(scenario: Scenario) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = host.current;
    const canvas = element?.querySelector<HTMLElement>(".recovery-wires");
    if (!element || !canvas) return;
    let disposed = false;
    let cleanup = () => {};
    const observer = new IntersectionObserver(async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        const {dia, shapes} = await import("@joint/core");
        if (disposed) return;
        const graph = new dia.Graph({}, {cellNamespace: shapes});
        const layer = document.createElement("div");
        canvas.append(layer);
        const paper = new dia.Paper({
          el: layer, model: graph, cellViewNamespace: shapes,
          interactive: false, async: false, background: {color: "transparent"},
        });
        const artwork = Array.from(element.querySelectorAll(".story-art"));
        const render = () => {
          const box = canvas.getBoundingClientRect();
          if (!box.width) return;
          paper.setDimensions(box.width, box.height);
          const rects = artwork.map(icon => icon.getBoundingClientRect());
          const links = rects.slice(1).map((next, index) => {
            const color = getComputedStyle(artwork[index + 1]).color;
            return artworkLink(shapes, box, rects[index], next, color, states[scenario][index + 1]);
          });
          graph.resetCells(links);
          element.dataset.ready = "true";
        };
        const resize = new ResizeObserver(render);
        cleanup = () => { resize.disconnect(); paper.remove(); graph.clear(); delete element.dataset.ready; };
        resize.observe(element);
        artwork.forEach(icon => resize.observe(icon));
        render();
        setFailed(false);
      } catch {
        cleanup();
        if (!disposed) setFailed(true);
      }
    }, {rootMargin: "200px"});
    observer.observe(element);
    return () => { disposed = true; observer.disconnect(); cleanup(); };
  }, [scenario]);

  return {host, failed};
}

export function RecoveryStory() {
  const t = useTranslations("business");
  const format = useFormatter();
  const minutes = (value: number) => format.number(value, {style: "unit", unit: "minute"});
  const [scenario, setScenario] = useState<Scenario>("outage");
  const [selected, setSelected] = useState<Step>(focusStep.outage);
  const {host, failed} = useRecoveryLinks(scenario);
  const selectedIndex = steps.indexOf(selected);
  const state = states[scenario][selectedIndex];
  const chooseScenario = (value: Scenario) => {
    setScenario(value);
    setSelected(focusStep[value]);
  };

  return (
    <section id="recovery-story" className="section-shell" aria-labelledby="story-title">
      <div className="story-heading">
        <div>
          <div className="hero-kicker">{t("sample")}</div>
          <h2 id="story-title" className="section-title">{t("title")}</h2>
          <p>{t("intro")}</p>
        </div>
        <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="button">
          {t("demo")}<ArrowUpRightIcon className="size-5 shrink-0" />
        </a>
      </div>
      <div className="story-console order-comparison" data-scenario={scenario}>
        <div className="order-scenarios" role="group" aria-label={t("scenarioLabel")}>
          {scenarios.map(value => (
            <button key={value} type="button" aria-pressed={scenario === value} onClick={() => chooseScenario(value)}
              data-scenario={value} aria-labelledby={`scenario-${value}`} aria-describedby={`outcome-${value}`}
              aria-controls="order-flow">
              <StoryIcon name={value} />
              <strong id={`scenario-${value}`}>{t(value)}</strong>
              {scenario === value ? <CheckIcon /> : <ArrowRightIcon />}
              <span id={`outcome-${value}`} data-testid={scenario === value ? "business-impact" : undefined}>
                {t(`${value}Outcome`)}
              </span>
            </button>
          ))}
        </div>
        <div className="story-body" id="order-flow">
          <figure className="story-map" aria-label={t("graphLabel")}>
            {failed && <p role="status">{t("unavailable")}</p>}
            <div ref={host} data-testid="recovery-diagram" className="order-diagram" role="group" aria-label={t("graphLabel")}>
              <div className="recovery-wires" aria-hidden="true" />
              {steps.map((step, index) => {
                const status = states[scenario][index];
                const active = selected === step;
                return (
                  <button type="button" key={step} data-step={step} data-state={status}
                    aria-pressed={active} onClick={() => setSelected(step)}
                    aria-labelledby={`step-name-${step}`} aria-describedby={`step-state-${step}`}>
                    <span className="story-art"><RecoveryArtwork step={step} /></span>
                    <bdi dir="ltr" className="story-number">0{index + 1}</bdi>
                    <span id={`step-name-${step}`} className="story-name">{t(step)}</span>
                    <span id={`step-state-${step}`} className="story-state">{t(status)}</span>
                  </button>
                );
              })}
            </div>
            <figcaption>{t("hint")}</figcaption>
          </figure>
          <div className="story-detail" data-state={state} aria-live="polite" aria-atomic="true">
            <div className="order-inspect">
              <bdi dir="ltr">0{selectedIndex + 1} / 0{steps.length}</bdi>
              {[-1, 1].map(delta => {
                const nextIndex = (selectedIndex + delta + steps.length) % steps.length;
                const next = steps[nextIndex];
                return <button key={delta} type="button" aria-label={`${t(next)} · 0${nextIndex + 1}/0${steps.length}`}
                  onClick={() => setSelected(next)}><ArrowRightIcon /></button>;
              })}
            </div>
            <div>
              <h3><StoryIcon name={selected} />{t(selected)}</h3>
              <span className="story-state">{t(state)}</span>
            </div>
            <p>{t(`${selected}Detail`)}</p>
          </div>
          <div className="story-targets">
            <dl>
              <div><dt>{t("rto")}</dt><dd><StoryIcon name="clock" /><bdi>{minutes(60)}</bdi></dd></div>
              <div><dt>{t("rpo")}</dt><dd><StoryIcon name="history" /><bdi>{minutes(15)}</bdi></dd></div>
            </dl>
            <p>{t("objectives")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const reviewTopics = [
  ["exposure", "outage"], ["safeguards", "check"], ["priorities", "owner"],
] as const;
const assessmentAreas = [
  "identity", "isolation", "secrets", "supplyChain", "backups", "privacy", "response", "restoredService",
] as const;

export function CyberResilience() {
  const t = useTranslations("cyber");
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <section id="cyber-resilience" aria-labelledby="cyber-title">
        <div className="cyber-scene">
          <Image src={securityCampus} alt="" fill unoptimized loading="lazy" />
        </div>
        <div className="cyber-copy">
          <div className="cyber-eyebrow">{t("eyebrow")}</div>
          <h2 id="cyber-title">{t("title")}</h2>
          <p>{t("body")}</p>
          <dl>
            {reviewTopics.map(([topic, icon]) => (
              <div key={topic}>
                <dt><StoryIcon name={icon} />{t(`${topic}.title`)}</dt>
                <dd>{t(`${topic}.detail`)}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="cyber-open" aria-haspopup="dialog" aria-controls="cyber-areas"
            onClick={() => dialog.current?.showModal()}>
            {t("open")}<ArrowRightIcon className="size-5 shrink-0 rtl:rotate-180" />
          </button>
        </div>
      </section>
      <dialog id="cyber-areas" ref={dialog} aria-labelledby="cyber-areas-title">
        <div className="cyber-bar">
          <span className="cyber-eyebrow">{t("eyebrow")}</span>
          <form method="dialog">
            <button type="submit" aria-label={t("close")}><CloseIcon className="size-5" /></button>
          </form>
        </div>
        <div className="cyber-content">
          <h3 id="cyber-areas-title">{t("caption")}</h3>
          <p>{t("intro")}</p>
          <ol>
            {assessmentAreas.map((area, index) => (
              <li key={area}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h4>{t(`areas.${area}.title`)}</h4>
                  <p>{t(`areas.${area}.question`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="cyber-note">{t("note")}</p>
        </div>
      </dialog>
    </>
  );
}
