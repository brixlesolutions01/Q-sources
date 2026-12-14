"use client";

import { CATEGORIES, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/data";
import { useSite } from "./SiteContext";
import { LinkedInIcon, MailIcon, PhoneIcon } from "./icons";
import { IntentLink, Reveal } from "./ui";

export default function Footer() {
  const { t, catLabel, goCategory } = useSite();
  return (
    <footer className="site" id="dealers">
      <div className="wrap">
        <Reveal className="cols">
          <div>
            <div className="fbrand-wrap">
              <img className="flogo" src="assets/images/q-resources-logo.png" alt="Quantum Resource Facilius — Q logo" width={44} height={44} loading="lazy" />
              <div className="fbrand">
                Q<i>.</i> RESOURCES
              </div>
            </div>
            <p style={{ margin: "10px 0 0", maxWidth: "32ch" }}>Quantum Resource Facilius, LLC — Used Oilfield and Wireline Equipment.</p>
            <p style={{ margin: "10px 0 0" }}>
              <a href="https://www.q-resources.com/" target="_blank" rel="noopener">
                www.q-resources.com ↗
              </a>
            </p>
          </div>
          <div>
            <h4>{t("foot_categories")}</h4>
            <ul>
              {CATEGORIES.slice(0, 7).map((c) => (
                <li key={c.key}>
                  <button type="button" onClick={() => goCategory(c.key)}>
                    {catLabel(c.key)}
                  </button>
                </li>
              ))}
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
                <a href="#spotlight">Featured Equipment</a>
              </li>
              <li>
                <a href="https://www.q-resources.com/product-category/all-items/" target="_blank" rel="noopener">
                  All listings on Q-Resources.com
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4>{t("foot_contact")}</h4>
            <div className="f-social" aria-label="Q-Resources on social media">
              <a href="https://www.linkedin.com/company/quantum-resource-facilius-llc" target="_blank" rel="noopener" aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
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
          <span>Integrity · Respect · Honor</span>
        </div>
      </div>
    </footer>
  );
}
