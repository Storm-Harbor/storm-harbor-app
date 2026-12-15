"use client";

import Image from "next/image";
import {useTranslations} from "next-intl";
import {useEffect, useState} from "react";

const previews = [
  {file: "readiness", label: "dashboard.readiness"},
  {file: "journey", label: "business.rehearsal"},
  {file: "evidence", label: "business.evidence"},
] as const;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const previewUrl = (file: string) => `${basePath}/lens-previews/${file}.webp`;

export function HeroScenarios() {
  const t = useTranslations();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [pointerOver, setPointerOver] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  useEffect(() => {
    if (!playing || pointerOver || focusWithin) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function syncRotation() {
      window.clearInterval(timer);
      if (!preference.matches && !document.hidden) {
        timer = window.setInterval(() => setActive(current => (current + 1) % previews.length), 7000);
      }
    }
    syncRotation();
    preference.addEventListener("change", syncRotation);
    document.addEventListener("visibilitychange", syncRotation);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener("change", syncRotation);
      document.removeEventListener("visibilitychange", syncRotation);
    };
  }, [playing, pointerOver, focusWithin]);

  return (
    <figure
      className="hero-scenarios"
      aria-label={t("dashboard.ariaLabel")}
      onPointerEnter={event => { if (event.pointerType === "mouse") setPointerOver(true); }}
      onPointerLeave={() => setPointerOver(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false); }}
    >
      <div
        className="hero-scenarios-backdrop"
        style={{backgroundImage: `url(${previewUrl(previews[active].file)})`}}
        aria-hidden="true"
      />
      <div className="hero-scenarios-stage" aria-hidden="true">
        <div className="hero-scenarios-frame">
          {previews.map(({file}, index) => (
            <Image
              key={file}
              src={previewUrl(file)}
              fill
              sizes="(min-width: 1024px) 55vw, 95vw"
              alt=""
              unoptimized
              loading="eager"
              fetchPriority={index === 0 ? "high" : "low"}
              data-active={index === active}
            />
          ))}
        </div>
      </div>
      <figcaption className="hero-scenarios-caption">
        <span className="text-[11px] font-medium text-slate-400">Harbor Lens · {t("dashboard.preview")}</span>
        <div className="hero-scenarios-controls">
          {previews.map(({file, label}, index) => (
            <button
              key={file}
              type="button"
              aria-pressed={active === index}
              onClick={() => { setActive(index); setPlaying(false); }}
            >
              {t(label)}
            </button>
          ))}
          <button
            type="button"
            className="hero-scenarios-playback"
            aria-label={t(playing ? "hero.pauseScenarios" : "hero.playScenarios")}
            onClick={() => setPlaying(current => !current)}
          >
            <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
