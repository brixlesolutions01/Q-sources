"use client";

import { useState, type FormEvent } from "react";
import { CATEGORIES, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/data";
import { useSite, type FormState } from "./SiteContext";
import { IntentLink, Reveal } from "./ui";

const INTENTS = ["Buy equipment", "Sell equipment", "Project management"];

/* No server yet: "Send request" opens an email draft to Q with the request
   in it. When the backend is ready, this is where the form posts to the API. */
function mailtoFor(f: FormState) {
  const v = (s: string) => s.trim() || "—";
  const lines = [
    "I want to: " + f.intent,
    "Category: " + f.category,
    "Equipment or part details: " + v(f.details),
    "Name: " + v(f.name),
    "Company: " + v(f.company),
    "Email: " + v(f.email),
    "Phone or WhatsApp: " + v(f.phone),
  ];
  return (
    `mailto:${CONTACT_EMAIL}` +
    "?subject=" +
    encodeURIComponent("Equipment request — " + f.intent + " (" + f.category + ")") +
    "&body=" +
    encodeURIComponent(lines.join("\n"))
  );
}

export function Contact() {
  const { t, catLabel, form, setForm } = useSite();
  const [sentHref, setSentHref] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const href = mailtoFor(form);
    setSentHref(href);
    window.location.href = href;
  };

  return (
    <section className="block contact-sec" id="contact">
      <div className="wrap">
        <Reveal className="contact-grid">
          <div className="contact-left">
            <h2>{t("contact_title")}</h2>
            <p>
              Many wireline items are never publicly listed. Tell us what you need or what you want to sell, and we will reply within one business day.
            </p>
            <p className="contact-links">
              <a href={CONTACT_PHONE.href} dir="ltr">{CONTACT_PHONE.label}</a>
              <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>
            </p>
            <div className="contact-points">
              <div className="cp">
                <b>Deep industry network</b>
                <span>Direct access to operators, service companies, and owners worldwide.</span>
              </div>
              <div className="cp">
                <b>Inquiry only, no online payments</b>
                <span>Deals are agreed with you directly, so there is no checkout and no card data on this site.</span>
              </div>
              <div className="cp">
                <b>Experience that audits suppliers</b>
                <span>15+ years of project management and ISO 9001, 14001, 45001 auditing.</span>
              </div>
            </div>
          </div>
          <form className="req-form" noValidate onSubmit={onSubmit}>
            <div className={`sent${sentHref ? " show" : ""}`} role="status">
              {sentHref ? (
                <>
                  Your email app should open with this request addressed to Q. If it doesn&apos;t, <a href={sentHref}>tap here to open it</a> — photos
                  or documents can be attached there.
                </>
              ) : null}
            </div>
            <div className="frow">
              <div className="field">
                <label htmlFor="fIntent">{t("f_intent")}</label>
                <select id="fIntent" name="intent" value={form.intent} onChange={(e) => setForm({ intent: e.target.value })}>
                  {INTENTS.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="fCategory">{t("lbl_category")}</label>
                <select id="fCategory" name="category" value={form.category} onChange={(e) => setForm({ category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.label}>
                      {catLabel(c.key)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="fDetails">{t("f_details")}</label>
              <textarea
                id="fDetails"
                name="details"
                placeholder="Make, model, year, quantity, part number, delivery country"
                value={form.details}
                onChange={(e) => setForm({ details: e.target.value })}
              ></textarea>
            </div>
            <div className="frow">
              <div className="field">
                <label htmlFor="fName">{t("f_name")}</label>
                <input type="text" id="fName" name="name" autoComplete="name" value={form.name} onChange={(e) => setForm({ name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="fCompany">{t("f_company")}</label>
                <input
                  type="text"
                  id="fCompany"
                  name="company"
                  autoComplete="organization"
                  value={form.company}
                  onChange={(e) => setForm({ company: e.target.value })}
                />
              </div>
            </div>
            <div className="frow">
              <div className="field">
                <label htmlFor="fEmail">{t("f_email")}</label>
                <input type="email" id="fEmail" name="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ email: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="fPhone">{t("f_phone")}</label>
                <input type="tel" id="fPhone" name="phone" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ phone: e.target.value })} />
              </div>
            </div>
            <button className="send" type="submit" aria-describedby="emailDraftHint">
              {t("f_send")}
            </button>
            <p className="fine" id="emailDraftHint">
              This opens an email draft. You can attach photos or documents in your email app before sending.
            </p>
            <p className="fine">Your details are never shared publicly. We only contact you about this request.</p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="ctaband">
      <Reveal className="wrap row">
        <h2>
          What can Q do
          <br />{" "}
          <span>for you?</span>
        </h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <IntentLink className="btn-o" intent="Sell equipment">
            Sell your equipment
          </IntentLink>
          <a className="btn-w" href="#yard">
            Browse inventory
          </a>
        </div>
      </Reveal>
    </section>
  );
}
