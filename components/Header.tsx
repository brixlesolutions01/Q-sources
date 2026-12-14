"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CONTACT_PHONE, countFor } from "@/lib/data";
import { LANG_CODES, LANGUAGES, flagSrc } from "@/lib/i18n";
import { useSite } from "./SiteContext";
import { LinkedInIcon, PhoneIcon } from "./icons";
import { IntentLink } from "./ui";

export function TopStrip() {
  return (
    <div className="topstrip">
      <div className="wrap">
        <span className="ts-left">
          Quantum Resource Facilius, LLC — <b>Used Oilfield and Wireline Equipment.</b>{" "}
          <span className="ts-tagline">“What can Q do for you?”</span>
        </span>
        <div className="ts-right">
          <div className="ts-social" aria-label="Q-Resources on social media">
            <a href="https://www.linkedin.com/company/quantum-resource-facilius-llc" target="_blank" rel="noopener" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
          </div>
          <a className="ts-phone" href={CONTACT_PHONE.href} dir="ltr">
            <PhoneIcon />
            {CONTACT_PHONE.label}
          </a>
        </div>
      </div>
    </div>
  );
}

function LangSwitcher() {
  const { lang, setLang } = useSite();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  /* a click anywhere outside the menu closes it */
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <div className="lang-wrap">
      <button
        type="button"
        className="lang-btn"
        aria-haspopup="true"
        aria-expanded={open ? "true" : "false"}
        aria-label="Change language"
        onClick={(e) => {
          e.nativeEvent.stopImmediatePropagation();
          setOpen((o) => !o);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" />
        </svg>
        <img className="lflag" src={flagSrc(lang)} alt="" width={22} height={15} aria-hidden="true" />
        <span id="langCur">{LANG_CODES[lang]}</span>
        <span className="lcaret" aria-hidden="true"></span>
      </button>
      <div ref={menuRef} className={`lang-menu${open ? " open" : ""}`} role="menu" aria-label="Language">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            aria-pressed={l.code === lang ? "true" : "false"}
            onClick={() => {
              setLang(l.code);
              setOpen(false);
            }}
          >
            <img className="lflag" src={flagSrc(l.code)} alt="" width={22} height={15} loading="lazy" aria-hidden="true" />
            {l.name} <span className="lcode">{LANG_CODES[l.code]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Header() {
  const { t, catLabel, goCategory, mobileOpen, setMobileOpen, megaOpen, setMegaOpen } = useSite();

  return (
    <header className="site">
      <div className="wrap nav">
        <a className="brand" href="#top" aria-label="Q-Resources home">
          <img className="blogo" src="assets/images/q-resources-logo.png" alt="Quantum Resource Facilius — Q logo" width={44} height={44} />
          <span>
            <span className="bname">
              <span className="bl1">Quantum Resource</span> <span className="bl2">Facilius</span>
            </span>
          </span>
        </a>
        <nav className="navlinks" aria-label="Main">
          <div className="has-drop">
            <a
              className="dropbtn"
              href="#yard"
              aria-expanded={megaOpen ? "true" : "false"}
              aria-haspopup="true"
              onClick={(e) => {
                /* touch screens: first tap opens the menu, second follows the link */
                if (window.matchMedia("(hover: none)").matches && !megaOpen) {
                  e.preventDefault();
                  setMegaOpen(true);
                } else {
                  setMegaOpen(false);
                }
              }}
            >
              <span>{t("nav_inventory")}</span> <span className="caret" aria-hidden="true"></span>
            </a>
            <div className={`mega${megaOpen ? " open" : ""}`} role="menu" aria-label="Inventory categories">
              <div className="mega-grid">
                {CATEGORIES.map((c) => (
                  <button key={c.key} type="button" role="menuitem" onClick={() => goCategory(c.key)}>
                    {catLabel(c.key)}
                    <span className="cnt">{countFor(c.key)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <a href="#services">{t("nav_pm")}</a>
          <a href="#dealers">{t("nav_dealers")}</a>
          <a href="#spotlight">{t("nav_featured")}</a>
          <a href="#about">{t("nav_about")}</a>
          <IntentLink className="cta" intent="Sell equipment">
            {t("nav_sell")}
          </IntentLink>
        </nav>
        <LangSwitcher />
        <button
          type="button"
          className="burger"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen ? "true" : "false"}
          aria-controls="mobileMenu"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          ☰
        </button>
      </div>
      <div
        className={`mobile-menu${mobileOpen ? " open" : ""}`}
        id="mobileMenu"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a[href^='#']")) setMobileOpen(false);
        }}
      >
        <details>
          <summary>Inventory — all categories</summary>
          <div className="m-cats">
            {CATEGORIES.map((c) => (
              <button key={c.key} type="button" onClick={() => goCategory(c.key)}>
                {catLabel(c.key)} ({countFor(c.key)})
              </button>
            ))}
          </div>
        </details>
        <a href="#services">Project Management</a>
        <a href="#dealers">Dealers</a>
        <a href="#spotlight">Featured</a>
        <a href="#about">About</a>
        <IntentLink className="m-cta" intent="Sell equipment">
          Sell Your Equipment
        </IntentLink>
      </div>
    </header>
  );
}
