"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_FORM_URL } from "@/lib/data";
import { useSite } from "./SiteContext";
import { Arrow, IntentLink, Reveal } from "./ui";

const SERVICE_ICONS = {
  sell: (
    <>
      <path d="M20.5 13.5l-7 7a2 2 0 0 1-2.8 0L3 12.8V3h9.8l7.7 7.7a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1" />
    </>
  ),
  find: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.1 15.1 5.4 5.4" />
    </>
  ),
  "project-management": (
    <>
      <path d="M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="8" y="2" width="8" height="5" rx="1" />
      <path d="m8.5 14 2.5 2.5 4.5-5" />
    </>
  ),
};

type Service = {
  id: keyof typeof SERVICE_ICONS;
  no: string;
  img: string;
  showcaseImage?: string;
  alt: string;
  title: string;
  showcaseDescription: string;
  intro: string;
  will: string;
  points: string[];
  intent: string;
  cta: string;
};

export const SERVICES: Service[] = [
  {
    id: "sell",
    no: "01",
    img: "/assets/images/sell-your-equipment-truck.webp",
    showcaseImage: "/assets/images/sell-truck-portrait.webp",
    alt: "Wireline service truck at sunset, sell your equipment with Q-Resources",
    title: "Sell Your Equipment",
    showcaseDescription: "We list your wireline and oilfield equipment across multiple platforms. We reach out to buyers, negotiate on your behalf, and protect your privacy throughout the sale.",
    intro:
      "Let us sell your equipment and turn your assets into usable cash flow. We reach across multiple platforms to reach the right buyers and investors.",
    will: "We will:",
    points: [
      "List your equipment on multiple platforms",
      "Search out multiple potential buyers",
      "Negotiate the best price for you",
      "Protect your privacy and interests",
    ],
    intent: "Sell equipment",
    cta: "Sell your equipment",
  },
  {
    id: "find",
    no: "02",
    img: "/assets/images/find-your-equipment-truck.webp",
    showcaseImage: "/assets/images/find-truck-portrait.webp",
    alt: "White wireline truck on the highway, find your equipment with Q-Resources",
    title: "Find Your Equipment",
    showcaseDescription: "Tell us what your next job requires. We search our supplier network and multiple platforms for used wireline, slickline, and oilfield equipment that fits your operation.",
    intro:
      "Let us find the right equipment that you need to propel your business forward. We have deep connections in the industry to find just what you need.",
    will: "We will:",
    points: [
      "Search for your equipment on multiple platforms",
      "Search out multiple potential suppliers",
      "Utilize our vast network to find your equipment",
      "Work with our deep field of connections within the industry",
      "Protect your privacy and interests",
    ],
    intent: "Buy equipment",
    cta: "Tell Your Need",
  },
  {
    id: "project-management",
    no: "03",
    img: "/assets/images/project-management.webp?v=2", // ?v=2: the picture was replaced; phones had the old one cached
    alt: "Project manager in a hard hat reviewing plans at a desk — project management by Q-Resources",
    title: "Project Management",
    showcaseDescription: "We represent buyers and sellers who are managing equipment projects remotely. We visit suppliers, check work against your requirements, and report back on progress.",
    intro:
      "Purchasing new equipment and concerned about managing the project remotely? Purchasing from another country but want to have quantifiable progress reporting? Let us do the work.",
    will: "We provide:",
    points: [
      "Buyer representation",
      "Seller representation",
      "Onsite supplier visits",
      "Onsite supplier audits",
      "Over 20 years of project management experience",
      "Over 40 years of manufacturing management",
      "Experience with multiple products and technologies",
      "Vast experience with purchasing, planning, MRP, production, account payables / receivables, collections, and shipping",
      "Auditing of supplier conformance and commitment to on-time delivery",
      "Continual progress reporting of supplier conformance",
      "Auditor experience certified with ISO 9001-2015, 14001-2015, and 45001-2015",
    ],
    intent: "Project management",
    cta: "Start a project",
  },
];

/* On phones/tablets each card is an accordion (the toggle only shows there). */
function ServiceCard({ s }: { s: Service }) {
  const [open, setOpen] = useState(false);
  /* opened from the Services menu (/services/#sell …): unfold that card */
  useEffect(() => {
    const check = () => {
      if (window.location.hash === `#${s.id}`) setOpen(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [s.id]);
  return (
    <Reveal as="article" id={s.id} className={`svc-card${open ? " open" : ""}`}>
      <div className="svc-media">
        <img src={s.img} alt={s.alt} loading="lazy" />
        <span className="sno">{s.no}</span>
      </div>
      <div className="svc-body">
        <h3>{s.title}</h3>
        <p className="svc-intro">{s.intro}</p>
        <p className="svc-will">{s.will}</p>
        <ul>
          {s.points.map((p) => (
            <li key={p}>
              <span className="sarrow arrow-plain" aria-hidden="true">
                <Arrow />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <IntentLink className="btn-o svc-btn" intent={s.intent}>
          {s.cta}
        </IntentLink>
      </div>
      <button
        type="button"
        className="svc-toggle"
        aria-expanded={open ? "true" : "false"}
        aria-label={open ? "Hide service details" : "Show service details"}
        onClick={() => setOpen((o) => !o)}
      ></button>
    </Reveal>
  );
}

function ServiceShowcase() {
  return (
    <div className="service-showcase">
      {SERVICES.map((service) => (
        <Reveal as="article" key={service.id} className="service-preview" id={service.id}>
          <img src={service.showcaseImage ?? service.img} alt={service.alt} loading="lazy" />
          <div className="service-preview-body">
            <div className="service-preview-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {SERVICE_ICONS[service.id]}
              </svg>
              <span>{service.no}</span>
            </div>
            <h3>{service.title}</h3>
            <p>{service.showcaseDescription}</p>
            <div className="service-preview-actions">
              <Link
                className="btn-o service-preview-cta"
                href={`/services/#${service.id}`}
                aria-label={`View Details for ${service.title}`}
              >
                View Details <Arrow />
              </Link>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* The closing question, as one card: the last section of the home page and
   the About page. A page can add a line under the question and name the button. */
export function QCta({ text, button = "Contact us" }: { text?: string; button?: string } = {}) {
  return (
    <section className="block q-cta-sec" aria-label="Contact us">
      <div className="wrap">
        <Reveal className={`svc-cta${text ? " has-text" : ""}`}>
          <div className="q-cta-copy">
            <h2>
              <span aria-hidden="true">“</span>What can <span>Q</span> do for you?<span aria-hidden="true">”</span>
            </h2>
            {text ? <p>{text}</p> : null}
          </div>
          <Link className="btn-o" href={CONTACT_FORM_URL}>
            {button}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export default function Services({ compact = false }: { compact?: boolean }) {
  const { t } = useSite();
  return (
    <section className={compact ? "block home-services" : "block"} id="services">
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("svc_title")}</h2>
          </div>
        </Reveal>

        {compact ? (
          <ServiceShowcase />
        ) : (
          SERVICES.map((s) => <ServiceCard key={s.no} s={s} />)
        )}
      </div>
    </section>
  );
}
