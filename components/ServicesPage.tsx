import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_FORM_URL, serviceUrl } from "@/lib/data";
import Faq, { type FaqEntry } from "./Faq";
import ServicesNav from "./ServicesNav";
import SourcingList from "./SourcingList";
import { Arrow, IntentLink, Reveal, SectionLink } from "./ui";

/* /services/: brokerage, sourcing and project management on one page.
   Each service also has its own page (ServiceDetail), made
   from the same sections; the header menu, footer and home page link to those. */

const OVERVIEW = [
  {
    id: "sell",
    title: "Sell Your Equipment",
    text: "Connect with potential buyers and turn your unused or surplus oilfield equipment into working capital through our brokerage services.",
    link: "How we sell it",
  },
  {
    id: "find",
    title: "Find Your Equipment",
    text: "Source the used oilfield equipment your business needs through our industry network, even when it is not currently listed in our inventory.",
    link: "How we source it",
  },
  {
    id: "project-management",
    title: "Project Management",
    text: "Receive professional assistance with equipment-related projects, supplier coordination, buyer representation, and progress monitoring.",
    link: "What we manage",
  },
];

/* How each service runs, in order. Together the steps cover everything the
   old checklists named (listing, promotion, buyers, negotiation, sale,
   representation, network, procurement, confidentiality). */
/* line icons for the three service cards (24×24, stroke = currentColor) */
const CARD_ICONS: Record<string, ReactNode> = {
  /* price tag */
  sell: (
    <>
      <path d="M3 12.2V4a1 1 0 0 1 1-1h8.2a1 1 0 0 1 .7.3l8 8a1 1 0 0 1 0 1.4l-8.2 8.2a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1-.3-.7z" />
      <circle cx="7.8" cy="7.8" r="1.6" />
    </>
  ),
  /* magnifier */
  find: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L21 21" />
    </>
  ),
  /* clipboard with a tick */
  "project-management": (
    <>
      <rect x="5" y="4" width="14" height="17" rx="1.5" />
      <path d="M9 4V2.8h6V4" />
      <path d="M9 13l2.2 2.2L15.5 11" />
    </>
  ),
};

const SELL_STEPS = [
  { title: "Share your equipment details", text: "Send us the specifications, condition and photos. Your details stay confidential." },
  { title: "We market it", text: "Your equipment is listed and promoted across multiple platforms." },
  { title: "We find buyers", text: "We identify potential buyers and represent you as the seller." },
  { title: "Negotiate and sell", text: "We assist with the price negotiation and help the sale go through." },
];

const FIND_STEPS = [
  { title: "Tell us what you need", text: "The equipment type, preferred specifications and any other requirements." },
  { title: "We search our network", text: "Beyond our listings: suppliers and sellers across our industry network." },
  { title: "We represent you", text: "We act for you as the buyer, with your interests and details protected." },
  { title: "Procurement", text: "We assist with procuring the equipment you choose." },
];

/* Facts already stated on the About page and in the home page FAQ: keep them in step. */
const PROOF = [
  { n: "26", label: "years in the oilfield" },
  { n: "20+", label: "years of project management" },
  { n: "40+", label: "years of manufacturing management" },
  { n: "ISO", label: "Certified auditor: ISO 9001, 14001 and 45001 (2015)" },
];

const NAV = [
  { id: "sell", label: "Sell" },
  { id: "find", label: "Find" },
  { id: "equipment-we-source", label: "What We Source" },
  { id: "project-management", label: "Project Management" },
  { id: "why-q", label: "Why Q" },
  { id: "services-faq", label: "FAQ" },
];

/* project management, in the order a project runs */
const PM_GROUPS = [
  { title: "Representation", points: ["Buyer representation", "Seller representation"] },
  {
    title: "Suppliers",
    points: ["Supplier coordination", "Onsite supplier visits", "Supplier audits", "Supplier performance monitoring"],
  },
  {
    title: "Procurement & Progress",
    points: ["Procurement assistance", "Project progress reporting", "Delivery coordination where applicable"],
  },
];

const FAQS: FaqEntry[] = [
  {
    q: "How can I sell my used oilfield equipment?",
    a: (
      <>
        <IntentLink intent="Sell equipment">Contact Q-Resources</IntentLink> with your equipment details, specifications, condition, and available
        photographs. Our team can discuss suitable brokerage and marketing opportunities for your equipment.
      </>
    ),
  },
  {
    q: "Can you source equipment that is not currently listed on your website?",
    a: "Yes. Our equipment sourcing service extends beyond the products currently listed in our inventory. Share your requirements, and our team can assist in identifying suitable equipment through our industry network.",
  },
  {
    q: "What types of oilfield equipment do you specialize in?",
    a: (
      <>
        Our primary specializations are used <Link href="/category/slickline/">slickline</Link> and{" "}
        <Link href="/category/e-line-cased-hole/">electric line (E-Line)</Link> equipment. We also assist with sourcing other oilfield equipment
        categories according to customer requirements.
      </>
    ),
  },
  {
    q: "Do you sell new oilfield equipment?",
    a: "No. Q-Resources specializes in the brokerage and sourcing of used oilfield equipment.",
  },
  {
    q: "Can you assist international equipment buyers?",
    a: "Customers purchasing equipment from different locations can contact our team to discuss equipment sourcing, buyer representation, and relevant project management requirements.",
  },
  {
    q: "What does your project management service include?",
    a: "Our project management services include buyer and seller representation, supplier coordination, supplier visits, progress reporting, and other equipment-related project assistance according to the client's requirements.",
  },
  {
    q: "How do I request specific equipment?",
    a: (
      <>
        Submit an <IntentLink intent="Buy equipment">equipment enquiry</IntentLink> containing the equipment type, preferred specifications, and any
        relevant requirements so our team can better understand your needs.
      </>
    ),
  },
];

/* numbered steps, joined by a line (down the column; the project management
   timeline runs the same steps across the page) */
function Steps({ items, label }: { items: { title: string; text: string }[]; label: string }) {
  return (
    <ol className="svp-steps" aria-label={label}>
      {items.map((s, i) => (
        <li key={s.title}>
          <span className="svp-step-n" aria-hidden="true">
            {i + 1}
          </span>
          <div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Specialty({ href, img, alt, title, link, children }: { href: string; img: string; alt: string; title: string; link: string; children: ReactNode }) {
  return (
    <Link className="svp-spec" href={href}>
      <img src={img} alt={alt} loading="lazy" />
      <div className="svp-spec-body">
        <h4>{title}</h4>
        <span className="svp-spec-text">{children}</span>
        <span className="svp-spec-go">
          {link} <Arrow />
        </span>
      </div>
    </Link>
  );
}

function SellSection({ title = "Sell Your Used Oilfield Equipment" }: { title?: string }) {
  return (
    <section className="block svp-sell" id="sell">
      <div className="wrap svp-split">
        {/* tall photo beside the text, wide photo when stacked: the whole truck shows in both */}
        <picture>
          <source media="(min-width:1021px)" srcSet="/assets/images/sell-truck-portrait.webp" />
          <img
            src="/assets/images/sell-your-equipment-truck.webp"
            alt="Used wireline service truck parked at sunset"
            loading="lazy"
          />
        </picture>
        <div className="svp-text">
          <h2>{title}</h2>
          <p>
            Whether you are upgrading your fleet, selling surplus equipment, or looking to recover value from unused assets, Q-Resources helps
            connect your equipment with relevant buyers across the oilfield industry.
          </p>
          <p>
            Our brokerage services support equipment owners throughout the selling process. We focus on used slickline and E-Line equipment,
            alongside other relevant equipment categories.
          </p>
          <Steps items={SELL_STEPS} label="How selling works" />
          <div className="svp-actions">
            <IntentLink className="btn-o" intent="Sell equipment">
              List Your Equipment
            </IntentLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function FindSection({ title = "Used Oilfield Equipment Sourcing" }: { title?: string }) {
  return (
    <section className="block svp-find" id="find">
      <div className="wrap svp-split svp-flip">
        {/* tall photo beside the text, wide photo when stacked: the whole truck shows in both */}
        <picture>
          <source media="(min-width:1021px)" srcSet="/assets/images/find-truck-portrait.webp" />
          <img
            src="/assets/images/find-your-equipment-truck.webp"
            alt="White wireline truck driving on an open highway"
            loading="lazy"
          />
        </picture>
        <div className="svp-text">
          <h2>{title}</h2>
          <p>
            Finding the right used oilfield equipment is not always limited to browsing available inventory. Q-Resources uses its industry
            relationships and equipment sourcing capabilities to help businesses identify equipment that meets their specific operational
            requirements.
          </p>
          <p>
            Whether you are looking for a slickline unit, an E-Line truck, or other specialized oilfield equipment, our team can assist in
            identifying suitable opportunities.
          </p>
          <Steps items={FIND_STEPS} label="How sourcing works" />
          <p className="svp-note">Not listed on our website? You can still request it.</p>
          <div className="svp-actions">
            <IntentLink className="btn-o" intent="Buy equipment">
              Request Equipment
            </IntentLink>
            <Link className="svp-btn-line" href="/all-equipment/">
              Browse Available Equipment
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function SourceSection() {
  return (
    <section className="block svp-source" id="equipment-we-source">
      <div className="wrap">
        <Reveal className="svp-head">
          <h2>Equipment We Can Source</h2>
          <p>
            While Q-Resources specializes in used slickline and electric line equipment, our industry network extends across a broader range of
            oilfield equipment categories. We can assist customers in sourcing equipment beyond our currently listed inventory.
          </p>
        </Reveal>

        <h3>Primary Equipment Specializations</h3>
        <div className="svp-specs">
          <Specialty
            href="/category/slickline/"
            img="/assets/images/slickline-company-trucks.webp"
            alt="Slickline trucks with masts parked in a yard"
            title="Slickline Equipment"
            link="View slickline equipment"
          >
            Used slickline units, trucks, and associated equipment for oilfield well intervention applications.
          </Specialty>
          <Specialty
            href="/category/e-line-cased-hole/"
            img="/assets/images/cased-hole-2013-peterbilt.webp"
            alt="Peterbilt cased hole wireline truck with its equipment bays open"
            title="E-Line Equipment"
            link="View E-Line equipment"
          >
            Used electric line trucks, units, and associated wireline equipment.
          </Specialty>
        </div>

        <h3>Additional Equipment Sourcing Capabilities</h3>
        <p className="svp-more-note">
          These are types of equipment we can help you look for, not a stock list. Where we have units available now, the link opens the listings.
        </p>
        <SourcingList />

        <p className="svp-co">
          <strong>Looking to acquire a business?</strong> Oilfield companies for sale are handled separately from equipment.{" "}
          <Link href="/companies-for-sale/">View companies for sale</Link>
        </p>

        <div className="svp-ask">
          <div>
            <h3>Can&apos;t Find the Equipment You&apos;re Looking For?</h3>
            <p>Share your equipment requirements with our team, and we can assist with your search beyond our current inventory.</p>
          </div>
          <IntentLink className="btn-o" intent="Buy equipment">
            Request Equipment
          </IntentLink>
        </div>
      </div>
    </section>
  );
}

function PmSection({ title = "Oilfield Equipment Project Management" }: { title?: string }) {
  return (
    <section className="block svp-pm" id="project-management">
      <div className="wrap">
        <div className="svp-split svp-flip">
          <img
            src="/assets/images/project-management.webp?v=2"
            alt="Project manager in a hard hat reviewing plans at a desk"
            width={1536}
            height={1024}
            loading="lazy"
          />
          <div className="svp-text">
            <h2>{title}</h2>
            <p>
              Q-Resources provides project management support for equipment-related transactions and procurement activities, helping clients
              coordinate suppliers, monitor progress, and maintain visibility throughout their projects.
            </p>
            <p>
              This service is particularly relevant to customers managing equipment-related projects remotely or working with suppliers across
              different locations.
            </p>
            <div className="svp-actions">
              <IntentLink className="btn-o" intent="Project management">
                Discuss Your Project
              </IntentLink>
            </div>
          </div>
        </div>
        <ol className="svp-tl" aria-label="What project management covers">
          {PM_GROUPS.map((g, i) => (
            <li key={g.title}>
              <span className="svp-step-n" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{g.title}</h3>
              <ul>
                {g.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function WhySection() {
  return (
    <section className="block svp-why" id="why-q">
      <div className="wrap">
        <Reveal className="svp-head">
          <h2>Why Work With Q-Resources?</h2>
        </Reveal>
        <Reveal className="svp-proof">
          {PROOF.map((p) => (
            <div key={p.label}>
              <b>{p.n}</b>
              <span>{p.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function ClosingBox() {
  return (
    <section className="block q-cta-sec" aria-labelledby="svp-cta-title">
      <div className="wrap">
        <Reveal className="svc-cta has-text">
          <div className="q-cta-copy">
            <h2 id="svp-cta-title">Let&apos;s Discuss Your Equipment Requirements</h2>
            <p>
              Whether you are looking to sell used equipment, source specialized oilfield equipment, or require project management support,
              Q-Resources is ready to discuss your requirements.
            </p>
          </div>
          <Link className="btn-o" href={CONTACT_FORM_URL}>
            Get in Touch
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* The page of one service. */
const DETAIL: Record<string, { h1: string; faqs: number[]; intent: string; cta: string; body: ReactNode }> = {
  sell: {
    h1: "Sell Your Used Oilfield Equipment",
    faqs: [0, 2, 3],
    intent: "Sell equipment",
    cta: "List Your Equipment",
    body: <SellSection title="How Selling Works" />,
  },
  find: {
    h1: "Used Oilfield Equipment Sourcing",
    faqs: [1, 2, 6, 4],
    intent: "Buy equipment",
    cta: "Request Equipment",
    body: (
      <>
        <FindSection title="How Sourcing Works" />
        <SourceSection />
      </>
    ),
  },
  "project-management": {
    h1: "Oilfield Equipment Project Management",
    faqs: [5, 4],
    intent: "Project management",
    cta: "Discuss Your Project",
    body: <PmSection title="What Project Management Covers" />,
  },
};

export function ServiceDetail({ id }: { id: string }) {
  const d = DETAIL[id];
  const s = OVERVIEW.find((o) => o.id === id);
  if (!d || !s) return null;
  return (
    <main className="svp svp-one">
      <section className="svp-hero">
        <img className="svp-hero-bg" src="/assets/images/wireline-truck-at-sunset.webp" alt="" width={1440} height={960} fetchPriority="high" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/services/">Services</Link>
            <span aria-hidden="true"> / </span>
            <Link href={serviceUrl(id)} aria-current="page">
              {s.title}
            </Link>
          </nav>
          <h1>{d.h1}</h1>
          <p>{s.text}</p>
          <div className="svp-hero-ctas">
            <IntentLink className="btn-o" intent={d.intent}>
              {d.cta}
            </IntentLink>
            <Link className="svp-btn-line" href="/services/">
              All Services
            </Link>
          </div>
        </div>
      </section>
      {d.body}
      <WhySection />
      <Faq id="services-faq" items={d.faqs.map((i) => FAQS[i])} title="Frequently Asked Questions" desc={`${s.title} with Q-Resources.`} cta={null} />
      <ClosingBox />
    </main>
  );
}

export default function ServicesPage() {
  return (
    <main className="svp">
      <section className="svp-hero">
        <img className="svp-hero-bg" src="/assets/images/wireline-truck-at-sunset.webp" alt="" width={1440} height={960} fetchPriority="high" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/services/" aria-current="page">
              Services
            </Link>
          </nav>
          <h1>Oilfield Equipment Brokerage &amp; Sourcing Services</h1>
          <p>
            Q-Resources helps businesses buy, sell, and source used oilfield equipment, with specialized expertise in slickline and electric line
            (E-Line) equipment, alongside project management and buyer representation services.
          </p>
          <div className="svp-hero-ctas">
            <SectionLink className="btn-o" section="sell">
              Sell Equipment
            </SectionLink>
            <SectionLink className="svp-btn-line" section="find">
              Find Equipment
            </SectionLink>
          </div>
        </div>
      </section>

      {/* the three services overlap the bottom of the hero, so they show on the first screen */}
      <section className="svp-over" id="our-services" aria-labelledby="svp-over-title">
        <div className="wrap">
          <h2 className="sr-only" id="svp-over-title">
            Our Services
          </h2>
          <div className="svp-over-grid">
            {OVERVIEW.map((s, i) => (
              <Link key={s.id} className="svp-card" href={serviceUrl(s.id)}>
                <span className="svp-card-top" aria-hidden="true">
                  <span className="svp-card-ic">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {CARD_ICONS[s.id]}
                    </svg>
                  </span>
                  <span className="svp-card-n">0{i + 1}</span>
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="svp-card-go">
                  {s.link} <Arrow />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ServicesNav items={NAV} />

      <SellSection />

      <FindSection />

      <SourceSection />

      <PmSection />

      <WhySection />

      {/* the closing box below is the call to action, so the FAQ has no button */}
      <Faq
        id="services-faq"
        items={FAQS}
        title="Frequently Asked Questions"
        desc="Selling, sourcing and project management at Q-Resources."
        cta={null}
      />

      <ClosingBox />
    </main>
  );
}
