"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useSite } from "./SiteContext";
import { IntentLink, Reveal } from "./ui";

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "faq_q1",
    a: "We list your equipment on multiple platforms, search out multiple potential buyers, and negotiate the best price for you — while protecting your privacy and interests. Your idle assets become usable cash flow, and you deal with us directly throughout.",
  },
  {
    q: "faq_q2",
    a: (
      <>
        Yes. Many wireline items are never publicly listed. We search multiple platforms and multiple potential suppliers, and work through our vast
        network and deep field of connections within the industry to find just what you need. Tell us what you&apos;re looking for in the{" "}
        <IntentLink intent="Buy equipment">request form</IntentLink>.
      </>
    ),
  },
  {
    q: "faq_q3",
    a: "No. There are no online payments on this site — no checkout and no card data. Every transaction is arranged and agreed directly with you, with clear steps and direct communication from first inquiry to delivery.",
  },
  {
    q: "faq_q4",
    a: "Buyer and seller representation, onsite supplier visits and onsite supplier audits, and continual progress reporting of supplier conformance. It is built for purchases you need to manage remotely — including buying from another country when you want quantifiable progress reporting.",
  },
  {
    q: "faq_q5",
    a: "Q audits supplier conformance and commitment to on-time delivery, backed by over 25 years of project management experience and over 40 years of manufacturing management. Auditor experience is certified with ISO 9001-2015, 14001-2015, and 45001-2015.",
  },
  {
    q: "faq_q6",
    a: "Yes. Protecting your privacy and interests is part of both our selling and our finding service. Your details are never shared publicly — we only contact you about your request.",
  },
];

function FaqItem({ q, a, startOpen }: { q: string; a: ReactNode; startOpen: boolean }) {
  const { t } = useSite();
  const [open, setOpen] = useState(startOpen);
  return (
    <div className={`faq-item${open ? " open" : ""}`}>
      <button type="button" aria-expanded={open ? "true" : "false"} onClick={() => setOpen((o) => !o)}>
        <span>{t(q)}</span>
        <span className="fx" aria-hidden="true">
          +
        </span>
      </button>
      <div className="faq-a">
        <p style={{ margin: 0 }}>{a}</p>
      </div>
    </div>
  );
}

export type FaqEntry = { q: string; a: ReactNode };

/* The first question starts open on every page. Home uses the default questions. Other pages (About) pass their own
   questions, title, line and button (cta={null}: no button, when the page
   already ends with a call to action); the look stays the same. */
export default function Faq({
  items = FAQS,
  title,
  desc,
  cta,
  id = "faq",
}: {
  items?: FaqEntry[];
  title?: string;
  desc?: string;
  cta?: { label: string; href: string } | null;
  id?: string;
} = {}) {
  const { t } = useSite();
  return (
    <section className="block faq-sec" id={id}>
      <div className="wrap">
        <div className="faq-layout">
          <Reveal className="faq-side">
            <h2>{title ?? t("faq_title")}</h2>
            <p>{desc ?? t("faq_desc")}</p>
            {cta === null ? null : cta ? (
              <Link className="btn-o faq-cta" href={cta.href}>
                {cta.label}
              </Link>
            ) : (
              <IntentLink className="btn-o faq-cta" intent="Buy equipment">
                {t("faq_cta")}
              </IntentLink>
            )}
          </Reveal>
          <Reveal className="faq-list">
            {items.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} startOpen={i === 0} />
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
