"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, CONTACT_EMAIL, CONTACT_PHONE, EQUIPMENT_DESCRIPTION, categoryUrl } from "@/lib/data";
import { useSite } from "./SiteContext";
import { MailIcon, PhoneIcon, SocialLinks } from "./icons";
import { IntentLink, Reveal, SectionLink } from "./ui";

export default function Footer() {
  const { t, catLabel } = useSite();
  /* categories up to Support Equipment; "More" opens the rest (Swab Rigs onwards) */
  const [moreCats, setMoreCats] = useState(false);
  const swabAt = CATEGORIES.findIndex((c) => c.key === "swab-rigs");
  const cutAt = swabAt > 0 ? swabAt : 3;
  const cats = moreCats ? CATEGORIES : CATEGORIES.slice(0, cutAt);
  return (
    <footer className="site" id="dealers">
      <div className="wrap">
        <Reveal className="cols">
          <div>
            <div className="fbrand-wrap">
              <img className="flogo" src="/assets/images/q-resources-logo.webp" alt="Quantum Resource Facilius — Q logo" width={44} height={44} loading="lazy" />
              <div className="fbrand">
                Q<i>.</i> RESOURCES
              </div>
            </div>
            <p style={{ margin: "10px 0 0", maxWidth: "32ch" }}>Quantum Resource Facilius, LLC — {EQUIPMENT_DESCRIPTION}</p>
          </div>
          <div>
            <h4>{t("foot_categories")}</h4>
            <ul>
              {cats.map((c) => (
                <li key={c.key}>
                  <Link href={categoryUrl(c.key)}>{catLabel(c.key)}</Link>
                </li>
              ))}
              {CATEGORIES.length > cutAt ? (
                <li>
                  <button type="button" className="f-more" aria-expanded={moreCats ? "true" : "false"} onClick={() => setMoreCats(!moreCats)}>
                    {moreCats ? "Less" : "More"}
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <h4>{t("foot_services")}</h4>
            <ul>
              <li>
                <IntentLink intent="Sell equipment">Sell Your Equipment</IntentLink>
              </li>
              <li>
                <IntentLink intent="Buy equipment">Find Your Equipment</IntentLink>
              </li>
              <li>
                <IntentLink intent="Project management">Project Management</IntentLink>
              </li>
              <li>
                <SectionLink page="/" section="spotlight">Featured Equipment</SectionLink>
              </li>
            </ul>
          </div>
          <div>
            <h4>{t("foot_contact")}</h4>
            <div className="f-social" aria-label="Q-Resources on social media">
              <SocialLinks />
            </div>
            <p className="f-contact-line">
              <MailIcon />
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <p className="f-contact-line">
              <PhoneIcon />
              <a href={CONTACT_PHONE.href} dir="ltr">{CONTACT_PHONE.label}</a>
            </p>
          </div>
        </Reveal>
        <div className="legal">
          <span>© Quantum Resource Facilius, LLC — Q-Resources</span>
          <Link className="legal-privacy" href="/privacy-policy/">Privacy Policy</Link>
          <span className="legal-credit">
            Designed by{" "}
            <a href="https://www.brixlesolutions.com/" target="_blank" rel="noopener">
              Brixle Solutions
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
