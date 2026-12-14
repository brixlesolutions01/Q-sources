"use client";

import { useState } from "react";
import { useSite } from "./SiteContext";
import { IntentLink, Reveal } from "./ui";

type Service = {
  no: string;
  img: string;
  alt: string;
  title: string;
  intro: string;
  will: string;
  points: string[];
  intent: string;
  cta: string;
};

const SERVICES: Service[] = [
  {
    no: "01",
    img: "assets/images/slickline-service-truck.jpg",
    alt: "Slickline service truck parked outdoors — sell your equipment with Q-Resources",
    title: "Sell Your Equipment",
    intro:
      "Let us sell your equipment and turn your assets into usable cash flow. We reach across multiple platforms to reach the right buyers and investors.",
    will: "We will:",
    points: [
      "List your equipment on multiple platforms",
      "Search out multiple potential buyers",
      "Negotiate the best price for you",
      "List your products on our live auction site",
      "Protect your privacy and interests",
    ],
    intent: "Sell equipment",
    cta: "Sell your equipment",
  },
  {
    no: "02",
    img: "assets/images/pumpjack-at-sunset.jpg",
    alt: "Pumpjack silhouetted against an orange sunset — find your equipment with Q-Resources",
    title: "Find Your Equipment",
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
    no: "03",
    img: "assets/images/project-management.jpg",
    alt: "Project manager in a hard hat reviewing plans at a desk — project management by Q-Resources",
    title: "Project Management",
    intro:
      "Purchasing new equipment and concerned about managing the project remotely? Purchasing from another country but want to have quantifiable progress reporting? Let us do the work.",
    will: "We provide:",
    points: [
      "Buyer representation",
      "Seller representation",
      "Onsite supplier visits",
      "Onsite supplier audits",
      "Over 15 years of project management experience",
      "Over 20 years of manufacturing management",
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
  return (
    <Reveal as="article" className={`svc-card${open ? " open" : ""}`}>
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
              <span className="sarrow" aria-hidden="true">
                →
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

export default function Services() {
  const { t } = useSite();
  return (
    <section className="block" id="services" style={{ paddingBottom: 64 }}>
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("svc_title")}</h2>
          </div>
        </Reveal>

        {SERVICES.map((s) => (
          <ServiceCard key={s.no} s={s} />
        ))}

        <Reveal className="lease-strip">
          <div>
            <h3>Lease program for buyers</h3>
            <p>One monthly payment covers your equipment costs.</p>
          </div>
          <a className="btn-y" href="https://www.q-resources.com/home-1/oilfield-equipment-auction/" target="_blank" rel="noopener">
            Ask about leasing
          </a>
        </Reveal>
      </div>
    </section>
  );
}
