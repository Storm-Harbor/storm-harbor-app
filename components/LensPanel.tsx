import Image from "next/image";
import {useTranslations} from "next-intl";
import {
  CheckIcon, ChevronDownIcon, FileCheckIcon, GaugeIcon, LayersIcon, NetworkIcon, RouteIcon, SettingsIcon,
} from "./Icons";

// A single link to the public demo. All controls in the illustration are sample data.
export function LensPanel() {
  const t = useTranslations("lensPanel");
  const site = useTranslations();
  const menu = [
    {icon: GaugeIcon, label: t("recovery")},
    {icon: NetworkIcon, label: t("services")},
    {icon: LayersIcon, label: t("resources")},
    {icon: RouteIcon, label: t("scenarios")},
    {icon: FileCheckIcon, label: site("dashboard.evidence")},
    {icon: SettingsIcon, label: t("settings")},
  ];
  const steps = [
    [t("prepare"), t("check")],
    [t("run"), t("simulate")],
    [t("validate"), t("confirm")],
  ];
  return (
    <a className="lens-cover" href="#lens-demo" aria-label={`${site("business.lensTitle")} · ${t("sample")}`}>
      <div className="lens-panel" aria-hidden="true">
        <aside>
          <strong lang="en" translate="no" dir="ltr">
            <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/logo.png`} width={20} height={20} alt="" />
            Harbor Lens
          </strong>
          {menu.map(({icon: Icon, label}) => <div key={label}><Icon />{label}</div>)}
        </aside>
        <div className="lens-workspace">
          <div className="lens-top">
            <div>
              <strong>{t("recovery")}</strong>
              <p>{t("intro")}</p>
            </div>
            <span>＋ {t("drill")}</span>
          </div>
          <div className="lens-steps">
            {steps.map(([name, description], index) => (
              <div key={name}>
                <span>{index === 0 ? <CheckIcon /> : index + 1}</span>
                <div><strong>{name}</strong><p>{description}</p></div>
              </div>
            ))}
          </div>
          <div className="lens-checks">
            <div><strong lang="en" translate="no">{t("checks")}</strong><span>{t("count")}</span></div>
            {(["workloads", "backup", "database", "secret"] as const).map(item => (
              <div key={item} className={item === "database" ? "is-warning" : ""}>
                {item === "database" ?
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path fill="#ffc34c" d="M7 2q1-2 2 0l6 11q.6 1.5-1 1.5H2Q.4 14.5 1 13Z"/>
                    <path stroke="#4a2d0b" strokeWidth="1.7" d="M8 5.5V10m0 1v1.5"/>
                  </svg> : <CheckIcon />}
                <bdi lang="en" translate="no">{t(item)}</bdi>
                <span>{item === "database" ? t("attention") : site("business.healthy")}</span>
                <ChevronDownIcon />
              </div>
            ))}
          </div>
        </div>
        <div className="lens-note"><bdi lang="en" translate="no">Harbor Lens</bdi> · {t("sample")}</div>
      </div>
    </a>
  );
}
