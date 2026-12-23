import {useTranslations} from "next-intl";
import {publicLinks} from "@/lib/public-links";
import {Brand} from "./Brand";
import {GithubIcon, MailIcon} from "./Icons";
import {LanguageSwitcher} from "./LanguageSwitcher";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="site-footer" aria-label={t("footer.openSource")}>
      <div className="footer-banner">
        <div
          aria-hidden="true"
          className="footer-lighthouse"
          style={{backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH || ""}/footer-lighthouse.webp)`}}
        />
        <div className="footer-inner">
          <Brand className="footer-brand" />
          <h2>{t("footer.tagline")}</h2>
          <div className="footer-actions">
            <a href="#contact" className="button button-primary">{t("footer.support")}</a>
            <a href={publicLinks.github} target="_blank" rel="noreferrer" className="button button-ghost">
              <GithubIcon className="size-6 shrink-0" />{t("nav.github")}
            </a>
          </div>
        </div>
      </div>
      <div className="footer-inner footer-bar">
        <div className="footer-links">
          <a href={publicLinks.lens} target="_blank" rel="noreferrer">{t("footer.demo")}</a>
          <a href={publicLinks.docs} target="_blank" rel="noreferrer">{t("nav.docs")}</a>
          <a href={publicLinks.mailto} className="footer-email">
            <MailIcon className="size-5 shrink-0" /><bdi dir="ltr" translate="no">{publicLinks.email}</bdi>
          </a>
        </div>
        <div className="footer-meta">
          <a href={publicLinks.license} target="_blank" rel="noreferrer"><bdi dir="ltr" translate="no">Apache 2.0</bdi></a>
          <LanguageSwitcher dockInFooter />
        </div>
      </div>
    </footer>
  );
}
