"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES, CONTACT_FORM_URL, CONTACT_PHONE, EQUIPMENT_DESCRIPTION, LOGIN_URL } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { LANG_CODES, LANGUAGES, flagSrc } from "@/lib/i18n";
import { useSite } from "./SiteContext";
import { SERVICES } from "./Services";
import { PhoneIcon, SocialLinks } from "./icons";

export function TopStrip() {
  return (
    <div className="topstrip">
      <div className="wrap">
        <span className="ts-left">
          <span className="ts-co">Quantum Resource Facilius, LLC — </span><b>{EQUIPMENT_DESCRIPTION}</b>{" "}
          <Link className="ts-tagline" href={CONTACT_FORM_URL}>“What can Q do for you?”</Link>
        </span>
        <div className="ts-right">
          {/* only icons: the social profiles, then the phone (its number is in its label) */}
          <div className="ts-social" aria-label="Q-Resources on social media and phone">
            <SocialLinks />
            <a className="ts-phone" href={CONTACT_PHONE.href} aria-label={`Call ${CONTACT_PHONE.label}`} title={CONTACT_PHONE.label}>
              <PhoneIcon />
            </a>
          </div>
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
  const { t, catLabel, mobileOpen, setMobileOpen, megaOpen, setMegaOpen } = useSite();
  const { countFor } = useCatalog();
  const router = useRouter();
  const pathname = usePathname();

  /* close the menus after moving to another page */
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    /* a menu link keeps focus after the click, which would keep its dropdown open */
    const el = document.activeElement as HTMLElement | null;
    if (el && el.closest(".navlinks")) el.blur();
  }, [pathname, setMegaOpen, setMobileOpen]);

  /* a click outside the Categories menu closes it */
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".has-drop")) setMegaOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [setMegaOpen]);

  /* the link of the page being shown is marked (orange) */
  const here = (...prefixes: string[]) => prefixes.some((pre) => pathname === pre || pathname.startsWith(pre));
  const navLink = (href: string, label: string, ...also: string[]) => {
    const on = here(href, ...also);
    return (
      <Link href={href} className={on ? "active" : undefined} aria-current={on ? "page" : undefined}>
        {label}
      </Link>
    );
  };
  const allOn = here("/all-equipment/", "/equipment/", "/category/");
  const svcOn = here("/services/");

  /* a category opens All Equipment filtered to it (/all-equipment/?cat=key) */
  const tellListing = (key = "all") => window.dispatchEvent(new CustomEvent("ae-url", { detail: key }));
  const openCategory = (key: string) => {
    setMobileOpen(false);
    setMegaOpen(false);
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(`/all-equipment/?cat=${key}`);
    tellListing(key);
  };

  return (
    <header className="site">
      <div className="wrap nav">
        <Link className="brand" href="/" aria-label="Q-Resources home">
          <img className="blogo" src="/assets/images/q-resources-logo.webp" alt="Quantum Resource Facilius — Q logo" width={44} height={44} />
          <span>
            <span className="bname">
              <span className="bl1">Quantum</span> <span className="bl2">Resource Facilius</span>
            </span>
          </span>
        </Link>
        <nav className="navlinks" aria-label="Main">
          <div className="has-drop">
            <Link
              className={`dropbtn${allOn ? " active" : ""}`}
              href="/all-equipment/"
              aria-current={here("/all-equipment/") ? "page" : undefined}
              aria-haspopup="true"
              onClick={() => tellListing()}
            >
              <span>{t("nav_all")}</span> <span className="caret" aria-hidden="true"></span>
            </Link>
            <div className={`mega${megaOpen ? " open" : ""}`} role="menu" aria-label="Equipment categories">
              <div className="mega-grid">
                {CATEGORIES.map((c) => (
                  <button key={c.key} type="button" role="menuitem" onClick={() => openCategory(c.key)}>
                    {catLabel(c.key)}
                    <span className="cnt">{countFor(c.key)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="has-drop drop-sm">
            <Link className={`dropbtn${svcOn ? " active" : ""}`} href="/services/" aria-current={svcOn ? "page" : undefined} aria-haspopup="true">
              <span>{t("foot_services")}</span> <span className="caret" aria-hidden="true"></span>
            </Link>
            <div className="mega mega-sm" role="menu" aria-label="Services">
              {SERVICES.map((s) => (
                <Link key={s.id} role="menuitem" href={`/services/#${s.id}`}>
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
          {navLink("/companies-for-sale/", t("nav_companies"))}
          {navLink("/about/", t("nav_about"))}
          {navLink("/contact/", t("nav_contact"))}
          <a className="cta" href={LOGIN_URL}>
            {t("nav_login")}
          </a>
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
          if ((e.target as HTMLElement).closest("a")) setMobileOpen(false);
        }}
      >
        <details>
          <summary className={allOn ? "active" : undefined}>{t("nav_all")}</summary>
          <div className="m-cats">
            <Link href="/all-equipment/" onClick={() => tellListing()}>
              {t("all_equipment")}
            </Link>
            {CATEGORIES.map((c) => (
              <button key={c.key} type="button" onClick={() => openCategory(c.key)}>
                {catLabel(c.key)} ({countFor(c.key)})
              </button>
            ))}
          </div>
        </details>
        <details>
          <summary className={svcOn ? "active" : undefined}>{t("foot_services")}</summary>
          <div className="m-cats">
            <Link href="/services/">{t("foot_services")}</Link>
            {SERVICES.map((s) => (
              <Link key={s.id} href={`/services/#${s.id}`}>
                {s.title}
              </Link>
            ))}
          </div>
        </details>
        {navLink("/companies-for-sale/", t("nav_companies"))}
        {navLink("/about/", t("nav_about"))}
        {navLink("/contact/", t("nav_contact"))}
        <a className="m-cta" href={LOGIN_URL}>
          {t("nav_login")}
        </a>
      </div>
    </header>
  );
}
