"use client";

import {useTranslations} from "next-intl";
import {useEffect, useState} from "react";
import {publicLinks} from "@/lib/public-links";
import {CheckIcon, CopyIcon, MailIcon} from "./Icons";
import {TechnicalText} from "./TechnicalText";

export function ContactSection() {
  const t = useTranslations("contact");
  const nav = useTranslations("nav");
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);

  useEffect(() => {
    if (feedback !== "copied") return;
    const timeout = window.setTimeout(() => setFeedback(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(publicLinks.email);
      setFeedback("copied");
    } catch {
      setFeedback("manual");
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="lens-layout">
        <div>
          <div className="hero-kicker">{nav("contact")}</div>
          <h2 className="section-title" id="contact-title">{t("title")}</h2>
          <p className="section-body"><TechnicalText>{t("body")}</TechnicalText></p>
        </div>
        <div className="contact-actions">
          <a className="button button-primary" href={publicLinks.mailto}>
            <MailIcon className="size-6 shrink-0" />{t("cta")}
          </a>
          <div className="contact-address">
            <a href={publicLinks.mailto} className="underline-offset-4 hover:underline">
              <bdi dir="ltr" translate="no">{publicLinks.email}</bdi>
            </a>
            <button type="button" onClick={copyEmail} aria-label={t("copy")} title={t("copy")}>
              {feedback === "copied" ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
            </button>
          </div>
          <div className="contact-feedback" aria-live="polite">{feedback && t(feedback)}</div>
        </div>
      </div>
    </section>
  );
}
