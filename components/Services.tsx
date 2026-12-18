"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_FORM_URL } from "@/lib/data";
import { useSite } from "./SiteContext";
import { Arrow, IntentLink, Reveal } from "./ui";

type Service = {
  id: string;
  no: string;
  img: string;
  previewImg?: string;
  alt: string;
  title: string;
  summary: string;
  highlights: string[];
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
    previewImg: "/assets/images/sell-truck-portrait.webp",
    alt: "Wireline service truck at sunset, sell your equipment with Q-Resources",
    title: "Sell Your Equipment",
    summary: "Turn idle oilfield equipment into cash. We put your listing in front of buyers and investors looking for trucks, rigs and support equipment.",
    highlights: [
      "List your equipment across multiple platforms",
      "Contact potential buyers directly",
      "Negotiate the sale price while protecting your privacy",
    ],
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
    previewImg: "/assets/images/find-truck-portrait.webp",
    alt: "White wireline truck on the highway, find your equipment with Q-Resources",
    title: "Find Your Equipment",
    summary: "Tell us what your next job requires. We use our industry contacts to find oilfield equipment that fits your operation, from slickline trucks to coiled tubing units.",
    highlights: [
      "Search listings across multiple platforms",
      "Reach out to suppliers in our network",
      "Keep your purchasing plans confidential",
    ],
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
    cta: "Find your equipment",
  },
  {
    id: "project-management",
    no: "03",
    img: "/assets/images/project-management.webp?v=2", // ?v=2: the picture was replaced; phones had the old one cached
    alt: "Project manager in a hard hat reviewing plans at a desk — project management by Q-Resources",
    title: "Project Management",
    summary: "Buying equipment from another country? With over 15 years of project management experience, we represent buyers and sellers and track work at the supplier’s site.",
    highlights: [
      "Visit and audit supplier facilities",
      "Check progress against delivery commitments",
      "Provide regular reports so you can follow the project remotely",
    ],
    intro:
      "Purchasing new equipment and concerned about managing the project remotely? Purchasing from another country but want to have quantifiable progress reporting? Let us do the work.",
    will: "We provide:",
    points: [
      "Buyer representation",
      "Seller representation",
      "Onsite supplier visits",
      "Onsite supplier audits",
      "Over 15 years of project management experience",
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

function ServicePreview({ service }: { service: Service }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="service-preview" id={service.id}>
      <div className="service-photo" onMouseLeave={() => setOpen(false)}>
        <img src={service.previewImg ?? service.img} alt={service.alt} loading="lazy" />
        <button
          type="button"
          aria-label={service.title}
          aria-controls={service.id + "-summary"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        />
        <div className="service-caption" id={service.id + "-summary"}>
          <p>{service.summary}</p>
          <ul>
            {service.highlights.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <div className="service-actions">
            <IntentLink className="btn-o" intent={service.intent}>
              {service.cta}
            </IntentLink>
            <Link
              className="btn-o"
              href={`/services/#${service.id}`}
              aria-label={`View More about ${service.title}`}
            >
              View More
            </Link>
          </div>
        </div>
      </div>
      <h3>{service.title}</h3>
    </article>
  );
}

/* The closing question, as one card: the last section of the home page */
export function QCta() {
  return (
    <section className="block q-cta-sec" aria-label="Contact us">
      <div className="wrap">
        <Reveal className="svc-cta">
          <h2>
            <span aria-hidden="true">“</span>What can <span>Q</span> do for you?<span aria-hidden="true">”</span>
          </h2>
          <Link className="btn-o" href={CONTACT_FORM_URL}>
            Contact us
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export default function Services({ compact = false }: { compact?: boolean }) {
  const { t } = useSite();
  return (
    <section className="block" id="services">
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("svc_title")}</h2>
          </div>
        </Reveal>

        {compact ? (
          <>
            <div className="service-previews">
              {SERVICES.map((service) => (
                <ServicePreview key={service.id} service={service} />
              ))}
            </div>
          </>
        ) : (
          SERVICES.map((s) => <ServiceCard key={s.no} s={s} />)
        )}
      </div>
    </section>
  );
}
