"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {useLocale, useTranslations} from "next-intl";
import {useEffect, useRef, useState} from "react";
import {usePathname, useRouter} from "@/i18n/navigation";
import {localeDirection, localeOptions, storeLocale} from "@/i18n/config";
import {CheckIcon, ChevronDownIcon} from "./Icons";

function LocaleFlag({code, flag}: {code: string; flag: string}) {
  if (code === "ca-ES") {
    return <span className="catalonia-flag" aria-hidden="true" />;
  }
  return <span className="text-sm leading-none" aria-hidden="true">{flag}</span>;
}

export function LanguageSwitcher({dockInFooter = false}: {dockInFooter?: boolean}) {
  const t = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const current = localeOptions.find((option) => option.code === locale) ?? localeOptions[0];
  const slot = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState(!dockInFooter);

  useEffect(() => {
    if (!dockInFooter || !slot.current) return;
    // Measure the slot, since the floating button itself always intersects the viewport.
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting), {
      rootMargin: "0px 0px 48px",
    });
    observer.observe(slot.current);
    return () => observer.disconnect();
  }, [dockInFooter]);

  const changeLanguage = (newLocale: (typeof localeOptions)[number]["code"]) => {
    if (newLocale === locale) return;
    storeLocale(newLocale);
    router.replace(pathname, {locale: newLocale});
  };

  return (
    <div ref={slot} className={dockInFooter ? "flex min-h-10 min-w-px items-center" : undefined}>
      <DropdownMenu.Root dir={localeDirection(locale)}>
        <DropdownMenu.Trigger asChild>
          <button className={floating ? "language-trigger language-floating" : "language-trigger"} type="button" aria-label={t("choose")}>
            <LocaleFlag code={current.code} flag={current.flag} />
            <bdi className="language-current">{t(current.code)}</bdi>
            <ChevronDownIcon className="size-4" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content side="top" align="end" sideOffset={9} collisionPadding={12} className="language-menu">
            <DropdownMenu.Label className="px-2.5 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              {t("choose")}
            </DropdownMenu.Label>
            {localeOptions.map((option) => (
              <DropdownMenu.Item
                key={option.code}
                onSelect={() => changeLanguage(option.code)}
                className="language-item"
                data-active={locale === option.code || undefined}
              >
                <span className="flex size-5 items-center justify-center">
                  <LocaleFlag code={option.code} flag={option.flag} />
                </span>
                <bdi>{t(option.code)}</bdi>
                {locale === option.code && <CheckIcon className="ms-auto size-4 text-blue-400" />}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
