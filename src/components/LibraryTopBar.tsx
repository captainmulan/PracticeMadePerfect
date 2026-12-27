import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { useState, type MouseEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { LibraryAudience } from "../utils/libraryAudience";

type LibraryTopBarProps = {
  onHome?: () => void;
  onCategory?: () => void;
  onLogin?: () => void;
  showHomeMenu?: boolean;
  brandName?: string;
  brandMark?: ReactNode;
  selectedAudience?: LibraryAudience | null;
  onAudienceChange?: (audience: LibraryAudience) => void;
};

export default function LibraryTopBar({ onHome, onCategory, onLogin, showHomeMenu = false, brandName = "Magic Library", brandMark, selectedAudience = null, onAudienceChange }: LibraryTopBarProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isSearch = location.pathname === "/search";
  const [leavingHome, setLeavingHome] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const locale = i18n.resolvedLanguage?.startsWith("mm") ? "mm" : "en";

  const selectLocale = (nextLocale: "mm" | "en") => {
    void i18n.changeLanguage(nextLocale);
    setLocaleMenuOpen(false);
  };

  const openHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHome) return;
    event.preventDefault();
    setLeavingHome(true);
    window.setTimeout(() => {
      onHome();
      setLeavingHome(false);
    }, 80);
  };

  return (
    <header className="library-top-bar">
      {leavingHome && typeof document !== "undefined"
        ? createPortal(
            <div className="home-return-loader" role="status" aria-live="polite">
              <span className="home-return-loader-emoji" aria-hidden="true">📚</span>
              <span>{t("common.openingLibrary")}</span>
              <span className="home-return-loader-dots" aria-hidden="true">...</span>
            </div>,
            document.body,
          )
        : null}
      <div className="library-top-bar-start">
        {showHomeMenu ? <div className="library-menu-wrap">
          <button
            type="button"
            className="library-menu-trigger"
            aria-label={t("nav.openMenu")}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
          {menuOpen ? (
            <div className="library-menu-panel" role="menu" aria-label={t("nav.moreOptions")}>
              {onCategory ? (
                <button type="button" role="menuitem" onClick={() => { onCategory(); setMenuOpen(false); }}>
                  {t("nav.category")}
                </button>
              ) : (
                <Link role="menuitem" to="/?view=category" onClick={() => setMenuOpen(false)}>{t("nav.category")}</Link>
              )}
              <Link role="menuitem" to="/search" onClick={() => setMenuOpen(false)}>{t("nav.search")}</Link>
              {showHomeMenu && (onLogin ? (
                <button type="button" role="menuitem" onClick={() => { onLogin(); setMenuOpen(false); }}>{t("nav.login")}</button>
              ) : (
                <Link role="menuitem" to="/?view=login" onClick={() => setMenuOpen(false)}>{t("nav.login")}</Link>
              ))}
              {[t("nav.settings"), t("nav.about")].map((item) => (
                <button key={item} type="button" role="menuitem" onClick={() => { setShowComingSoon(true); setMenuOpen(false); }}>
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div> : null}
      <Link className="library-top-bar-brand" to="/" onClick={openHome} aria-label={`${brandName} home`}>
        <span className="library-top-bar-mark" aria-hidden="true">{brandMark ?? "✦"}</span>
        <span>{brandName}</span>
      </Link>
      </div>
      <nav className="library-top-bar-nav" aria-label={t("nav.libraryNavigation", { defaultValue: "Library navigation" })}>
        <div className="library-top-bar-primary">
          {onCategory ? (
            <button type="button" className="library-top-bar-link" onClick={onCategory}>{t("nav.category")}</button>
          ) : (
            <Link className="library-top-bar-link" to="/?view=category">{t("nav.category")}</Link>
          )}
          <Link className={`library-top-bar-link ${isSearch ? "active" : ""}`} to="/search" aria-current={isSearch ? "page" : undefined}>
            {t("nav.search")}
          </Link>
          {showHomeMenu ? null : onLogin ? (
            <button type="button" className="library-top-bar-link library-top-bar-login" onClick={onLogin}>{t("nav.login")}</button>
          ) : (
            <Link className="library-top-bar-link library-top-bar-login" to="/?view=login">{t("nav.login")}</Link>
          )}
        </div>
        <div className="library-locale-wrap">
          <button
            type="button"
            className="library-locale-toggle"
            onClick={() => setLocaleMenuOpen((open) => !open)}
            aria-label={t("language.switchTo")}
            aria-expanded={localeMenuOpen}
            aria-haspopup="menu"
            title={t("language.switchTo")}
          >
            <span className="library-locale-full">{t("language.current")}</span>
          </button>
          {localeMenuOpen ? (
            <div className="library-locale-menu" role="menu" aria-label={t("language.choose")}>
              {(["mm", "en"] as const).map((option) => (
                <button key={option} type="button" role="menuitemradio" aria-checked={locale === option} onClick={() => selectLocale(option)}>
                  <span>{t(option === "mm" ? "language.myanmar" : "language.english")}</span>
                  {locale === option ? <span aria-hidden="true">✓</span> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {onAudienceChange ? (
          <div className="library-audience-switch" role="group" aria-label={t("nav.browseAudience")}>
            {(["Other", "Kid"] as const).map((audience) => (
              <button key={audience} type="button" className={selectedAudience === audience ? "active" : ""} aria-pressed={selectedAudience === audience} onClick={() => onAudienceChange(audience)}>
                {t(audience === "Other" ? "nav.other" : "nav.kid")}
              </button>
            ))}
          </div>
        ) : null}
      </nav>
      {showComingSoon && typeof document !== "undefined"
        ? createPortal(
            <div className="library-coming-soon" role="status" aria-live="polite">
              {t("common.comingSoon")}
              <button type="button" aria-label={t("common.dismiss")} onClick={() => setShowComingSoon(false)}>×</button>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}