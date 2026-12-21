"use client";

import {useEffect, useState} from "react";
import {useTranslations} from "next-intl";
import {Brand} from "./Brand";
import {ArrowUpRightIcon, CloseIcon, MenuIcon} from "./Icons";
import {Link} from "@/i18n/navigation";
import {publicLinks} from "@/lib/public-links";

const docsUrl = publicLinks.docs;
const showAuthentication = process.env.NEXT_PUBLIC_STATIC_WEBSITE !== "true";

export function Header() {
  const t = useTranslations("nav");
  const business = useTranslations("business");
  const authT = useTranslations("auth");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const navItems = [
    {href: "#product", label: t("product")},
    {href: "#capabilities", label: t("capabilities")},
    {href: "#architecture", label: t("architecture")},
    {href: "#open-source", label: <bdi translate="no" lang="en">{t("openSource")}</bdi>},
    {href: "#contact", label: t("contact")},
  ];

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#041120]/90 backdrop-blur-xl">
      <div className="header-inner mx-auto flex items-center justify-between">
        <Brand className="header-brand" />

        <nav className="hidden items-center gap-5 xl:flex" aria-label={t("primaryLabel")}>
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={item.href === "#contact" ? "nav-link nav-contact" : "nav-link"}>{item.label}</a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <a href={docsUrl} target="_blank" rel="noreferrer" className="button button-ghost h-10 px-4 text-xs">
            {t("docs")}
          </a>
          <a href={publicLinks.lens} target="_blank" rel="noreferrer" className="button button-light h-10 px-4 text-xs">
            <ArrowUpRightIcon className="size-4" />
            {business("demo")}
          </a>
          {showAuthentication && <Link href="/login" className="button button-primary h-10 px-4 text-xs">
            {authT("signIn")}
          </Link>}
        </div>

        <button
          className="flex size-10 items-center justify-center rounded border border-white/10 text-white xl:hidden"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? t("closeMenu") : t("openMenu")}
        >
          {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-navigation" className="absolute inset-x-0 top-[68px] h-[calc(100dvh-68px)] overflow-y-auto overscroll-contain border-t border-white/10 bg-[#111820] px-5 pt-4 pb-20 xl:hidden">
          <nav className="mx-auto flex max-w-lg flex-col" aria-label={t("primaryLabel")}>
            {navItems.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-white/10 py-5 text-xl font-semibold tracking-tight text-white"
              >
                {item.label}
                <span className="font-mono text-xs text-blue-400">0{index + 1}</span>
              </a>
            ))}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a href={docsUrl} target="_blank" rel="noreferrer" className="button button-ghost">{t("docs")}</a>
              <a href={publicLinks.lens} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="button button-primary">
                <ArrowUpRightIcon className="size-4" />{business("demo")}
              </a>
              {showAuthentication && <Link href="/login" onClick={() => setOpen(false)} className="button button-light col-span-2">
                {authT("signIn")}
              </Link>}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
