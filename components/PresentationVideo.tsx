"use client";

import {useLocale, useTranslations} from "next-intl";
import {useRef, useState} from "react";
import type {Locale} from "@/i18n/config";
import {publicLinks} from "@/lib/public-links";
import {CloseIcon} from "./Icons";

// Seconds when the email appears in each localized cut, independent of caption settings.
const contactStart: Record<Locale, number> = {
  "af-ZA": 61.2, "ar": 77.267, "bg-BG": 68.133, "ca-ES": 74.033,
  "de-DE": 75.433, "en-GB": 61.5, "en-US": 68.967, "es-ES": 74.5,
  "et-EE": 67.2, "fr-FR": 76.2, "he-IL": 72.133, "hi-IN": 82.033,
  "id-ID": 62.533, "it-IT": 79.467, "ja-JP": 67.367, "ko-KR": 77.567,
  "pl-PL": 62.567, "pt-BR": 82.0, "pt-PT": 68.867, "ru-RU": 74.967,
  "tr-TR": 69.667, "uk-UA": 71.933, "ur-PK": 69.867, "vi-VN": 61.7,
  "zh-Hans": 66.7,
};

export function PresentationVideo() {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const source = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/films/${locale}`;

  function syncContact({currentTarget}: React.SyntheticEvent<HTMLVideoElement>) {
    setShowContact(currentTarget.currentTime >= contactStart[locale]);
  }

  return (
    <>
      <a
        className="button button-ghost film-trigger"
        href={`${source}.mp4`}
        aria-haspopup="dialog"
        onClick={event => {
          if (!dialog.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setFailed(false);
          setShowContact(false);
          setOpen(true);
          dialog.current.showModal();
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path fill="currentColor" d="M3 2.7a1 1 0 0 1 1.53-.85l9 5.3a1 1 0 0 1 0 1.7l-9 5.3A1 1 0 0 1 3 13.3Z" />
        </svg>
        {t("hero.watch")}
      </a>
      <dialog
        ref={dialog}
        className="film-dialog"
        aria-label={t("hero.watch")}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => setOpen(false)}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <span className="text-sm font-semibold">Storm Harbor · {t(`language.${locale}`)}</span>
          <button type="button" className="grid size-10 cursor-pointer place-items-center rounded hover:bg-white/10"
            onClick={() => dialog.current?.close()} aria-label={t("hero.closeVideo")}>
            <CloseIcon className="size-5" />
          </button>
        </div>
        {open && (failed ? (
          <div className="grid min-h-48 place-content-center gap-4 p-6 text-center">
            <p role="alert">{t("hero.videoError")}</p>
            <a className="text-blue-300 underline" href={`${source}.mp4`}>{t("hero.openVideo")}</a>
          </div>
        ) : (
          <div className="film-stage">
            <video controls playsInline autoPlay src={`${source}.mp4`} aria-label={t("hero.watch")}
              onTimeUpdate={syncContact} onSeeking={syncContact} onSeeked={syncContact}
              onEnded={syncContact} onError={() => setFailed(true)}>
              <track kind="captions" src={`${source}.vtt`} srcLang={locale} label={t(`language.${locale}`)} />
            </video>
            {showContact && (
              <a className="film-contact" href={publicLinks.mailto} title={t("contact.cta")}>
                <span className="sr-only">{t("contact.cta")} <bdi dir="ltr">{publicLinks.email}</bdi></span>
              </a>
            )}
          </div>
        ))}
        <p className="px-4 py-3 text-center text-xs text-slate-300">{t("hero.status")}</p>
      </dialog>
    </>
  );
}
