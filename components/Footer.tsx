"use client";

import Link from "next/link";
import { CATEGORIES, COMPANIES_KEY, CONTACT_EMAIL, CONTACT_PHONE, EQUIPMENT_DESCRIPTION, categoryUrl } from "@/lib/data";
import { useSite } from "./SiteContext";
import { MailIcon, PhoneIcon, SocialLinks } from "./icons";
import { Reveal, SectionLink, ServiceLink } from "./ui";

export default function Footer() {
  const { t, catLabel } = useSite();
  /* the same 5 categories as the home page and All Equipment, each opening
     All Equipment at that category (/all-equipment/<key>/) */
  const cats = [...CATEGORIES.map((c) => c.key), COMPANIES_KEY];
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
              {cats.map((key) => (
                <li key={key}>
                  <Link href={categoryUrl(key)}>{key === COMPANIES_KEY ? t("nav_companies") : catLabel(key)}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t("foot_services")}</h4>
            <ul>
              <li>
                <ServiceLink id="sell">Sell Your Equipment</ServiceLink>
              </li>
              <li>
                <ServiceLink id="find">Find Your Equipment</ServiceLink>
              </li>
              <li>
                <ServiceLink id="project-management">Project Management</ServiceLink>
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
