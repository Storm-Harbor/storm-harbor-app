"use client";

import {useEffect, useRef, useState} from "react";
import {useLocale, useTranslations} from "next-intl";
import {localeDirection} from "@/i18n/config";
import {publicLinks} from "@/lib/public-links";
import {ArrowUpRightIcon} from "./Icons";

const steps = ["service", "apps", "data", "target", "check", "evidence"] as const;
const scenarios = ["baseline", "outage", "rehearsal"] as const;
const states = {
  baseline: ["healthy", "healthy", "healthy", "plannedState", "plannedState", "plannedState"],
  outage: ["impacted", "impacted", "blocked", "plannedState", "blocked", "plannedState"],
  rehearsal: ["healthy", "healthy", "healthy", "verified", "verified", "verified"],
} as const;
const colors = {healthy: "#60a5fa", impacted: "#fbbf24", blocked: "#fb7185", plannedState: "#94a3b8", verified: "#5eead4"};

export function RecoveryStory() {
  const t = useTranslations("business");
  const locale = useLocale();
  const direction = localeDirection(locale);
  const [scenario, setScenario] = useState<typeof scenarios[number]>("outage");
  const [selected, setSelected] = useState<typeof steps[number]>("data");
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const labels = steps.map(step => t(step));
  const stateLabels = states[scenario].map(state => t(state));
  // Serialize only presentation labels so React's locale updates rebuild the canvas.
  const presentation = JSON.stringify({labels, stateLabels});

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let cleanup = () => {};
    const observer = new IntersectionObserver(async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        const {dia, shapes} = await import("@joint/core");
        if (disposed) return;
        const {labels, stateLabels} = JSON.parse(presentation) as {labels: string[]; stateLabels: string[]};
        const graph = new dia.Graph({}, {cellNamespace: shapes});
        const canvas = document.createElement("div");
        element.append(canvas);
        const paper = new dia.Paper({
          el: canvas, model: graph, cellViewNamespace: shapes,
          width: element.clientWidth, height: 360, gridSize: 1,
          interactive: false, async: false, background: {color: "transparent"},
          defaultConnectionPoint: {name: "boundary"},
        });
        element.querySelector("svg")?.setAttribute("aria-hidden", "true");
        const render = () => {
          const width = element.clientWidth;
          if (!width) return;
          const narrow = width < 600;
          const height = narrow ? 650 : 360;
          paper.setDimensions(width, height);
          const nodeWidth = narrow ? Math.min(width - 48, 300) : (width - 100) / 3;
          const nodeHeight = 88;
          const nodes = steps.map((step, index) => {
            const column = index < 3 ? index : 5 - index;
            const x = narrow ? (width - nodeWidth) / 2 : 20 + column * (nodeWidth + 30);
            const y = narrow ? 12 + index * 108 : index < 3 ? 32 : 232;
            const state = states[scenario][index];
            const color = colors[state];
            return new shapes.standard.Rectangle({
              id: step, position: {x, y}, size: {width: nodeWidth, height: nodeHeight},
              markup: [{tagName: "rect", selector: "body"}, {tagName: "text", selector: "label"}, {tagName: "text", selector: "status"}],
              attrs: {
                body: {width: "calc(w)", height: "calc(h)", rx: 5, ry: 5, fill: step === selected ? "#1c3150" : "#152131", stroke: step === selected ? "#dbeafe" : color, strokeWidth: step === selected ? 2 : 1, cursor: "pointer"},
                label: {textWrap: {text: labels[index], width: nodeWidth - 28, height: 44}, x: direction === "rtl" ? nodeWidth - 14 : 14, y: 17, textAnchor: "start", textVerticalAnchor: "top", fontSize: 14, fontFamily: "system-ui, sans-serif", fontWeight: 600, fill: "#f1f5f9", style: {direction}, cursor: "pointer"},
                status: {text: stateLabels[index], x: direction === "rtl" ? nodeWidth - 14 : 14, y: 72, textAnchor: "start", fontSize: 11, fontFamily: "system-ui, sans-serif", fill: color, style: {direction}, cursor: "pointer"},
              },
            });
          });
          const links = nodes.slice(0, -1).map((node, index) => {
            const color = colors[states[scenario][index + 1]];
            return new shapes.standard.Link({
              source: {id: node.id, anchor: {name: narrow || index === 2 ? "bottom" : index < 2 ? "right" : "left"}},
              target: {id: nodes[index + 1].id, anchor: {name: narrow || index === 2 ? "top" : index < 2 ? "left" : "right"}},
              attrs: {line: {stroke: color, strokeWidth: 1.5, strokeDasharray: scenario === "rehearsal" ? "0" : "5 5", targetMarker: {type: "path", d: "M 7 -4 0 0 7 4 z", fill: color, stroke: "none"}}},
              connector: {name: "rounded", args: {radius: 12}},
            });
          });
          graph.resetCells([...links, ...nodes]);
        };
        paper.on("element:pointerclick", (view: {model: {id: string | number}}) => {
          const step = steps.find(step => step === view.model.id);
          if (step) setSelected(step);
        });
        const resize = new ResizeObserver(render);
        cleanup = () => { resize.disconnect(); paper.remove(); graph.clear(); delete element.dataset.ready; };
        resize.observe(element);
        render();
        setFailed(false);
        element.dataset.ready = "true";
      } catch {
        cleanup();
        if (!disposed) setFailed(true);
      }
    }, {rootMargin: "200px"});
    observer.observe(element);
    return () => { disposed = true; observer.disconnect(); cleanup(); };
  }, [scenario, selected, presentation, direction]);

  return (
    <section id="recovery-story" className="section-shell border-b border-white/10 bg-[#151e28]" aria-labelledby="story-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="section-eyebrow">{t("sample")}</div>
          <h2 id="story-title" className="section-title mt-5">{t("title")}</h2>
          <p className="section-body mt-5">{t("intro")}</p>
        </div>
        <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="button button-primary px-5">{t("demo")}<ArrowUpRightIcon className="size-4" /></a>
      </div>
      <div className="mt-10 overflow-hidden rounded-lg border border-blue-300/20 bg-[#0f1824] shadow-2xl">
        <div role="group" aria-label={t("scenarioLabel")} className="flex flex-wrap gap-2 border-b border-white/10 p-4">
          {scenarios.map(value => <button key={value} type="button" aria-pressed={scenario === value} onClick={() => setScenario(value)} className={`rounded border px-4 py-3 text-xs font-semibold ${scenario === value ? "border-blue-300/50 bg-blue-500/20 text-blue-100" : "border-white/10 text-slate-400 hover:text-white"}`}>{t(value)}</button>)}
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px]">
          <figure className="min-w-0 p-3 sm:p-5" aria-label={t("graphLabel")}>
            <div ref={host} data-testid="recovery-diagram" className="recovery-diagram" aria-hidden="true" />
            {failed && <p role="status" className="p-4 text-sm text-amber-200">{t("unavailable")}</p>}
            <figcaption className="px-3 py-4 text-xs leading-6 text-slate-400">{t("hint")}</figcaption>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={t("graphLabel")}>
              {steps.map((step, index) => <button key={step} type="button" aria-pressed={selected === step} onClick={() => setSelected(step)} className={`rounded border p-3 text-start text-xs leading-5 ${selected === step ? "border-blue-300/50 bg-blue-400/10 text-white" : "border-white/10 text-slate-400"}`}><span className="me-2 font-mono text-blue-300">0{index + 1}</span>{t(step)}</button>)}
            </div>
          </figure>
          <aside className="border-t border-white/10 bg-blue-500/[0.03] p-6 lg:border-s lg:border-t-0">
            <div aria-live="polite" aria-atomic="true" data-testid="business-impact">
              <div className="section-eyebrow">{t("outcomeLabel")}</div>
              <p className="mt-4 text-lg font-semibold leading-7 text-white">{t(`${scenario}Outcome`)}</p>
              <div className="mt-7 border-t border-white/10 pt-5">
                <h3 className="text-sm font-semibold text-blue-200">{t(selected)}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">{t(`${selected}Detail`)}</p>
                <p className="mt-3 text-xs font-semibold" style={{color: colors[states[scenario][steps.indexOf(selected)]]}}>{t(states[scenario][steps.indexOf(selected)])}</p>
              </div>
            </div>
            <dl className="mt-7 space-y-4 border-t border-white/10 pt-5">
              <div><dt className="text-xs leading-5 text-slate-400">{t("rto")}</dt><dd className="mt-1 font-mono text-xl text-white"><bdi dir="ltr">60 min</bdi></dd></div>
              <div><dt className="text-xs leading-5 text-slate-400">{t("rpo")}</dt><dd className="mt-1 font-mono text-xl text-white"><bdi dir="ltr">15 min</bdi></dd></div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-slate-400">{t("objectives")}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
