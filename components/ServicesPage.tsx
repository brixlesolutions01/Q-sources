import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_FORM_URL } from "@/lib/data";
import Faq, { type FaqEntry } from "./Faq";
import SourcingList from "./SourcingList";
import { Arrow, IntentLink, Reveal } from "./ui";

/* /services/: brokerage, sourcing and project management on one page.
   #sell, #find and #project-management are linked from the header menu and
   the home page cards, so keep those ids. */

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

const SELL_POINTS = [
  "Equipment marketing and listings",
  "Identification of potential buyers",
  "Multi-platform equipment promotion",
  "Price negotiation assistance",
  "Equipment sales facilitation",
  "Seller representation",
  "Protection of client interests and confidentiality",
];

const FIND_POINTS = [
  "Equipment requirement identification",
  "Used equipment sourcing",
  "Supplier and seller identification",
  "Industry network utilization",
  "Equipment procurement assistance",
  "Buyer representation",
  "Protection of client interests and confidentiality",
];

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

const WHY = [
  {
    title: "Specialized Equipment Expertise",
    text: "Focused expertise in slickline, E-Line, and other used oilfield equipment categories.",
  },
  {
    title: "Established Industry Network",
    text: "Industry relationships that support equipment sourcing and connections between buyers and sellers.",
  },
  {
    title: "Buyer & Seller Representation",
    text: "Professional assistance throughout equipment sourcing, sales, and equipment-related transactions.",
  },
  {
    title: "Industry Experience",
    text: "Relevant experience in oilfield equipment sales, project management, and supplier coordination.",
  },
  {
    title: "Integrity & Confidentiality",
    text: "A professional approach focused on protecting client interests and facilitating fair transactions.",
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

function Points({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="svp-points" aria-label={label}>
      {items.map((p) => (
        <li key={p}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p}
        </li>
      ))}
    </ul>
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
          <a className="btn-o" href="#our-services">
            Explore Our Services
          </a>
        </div>
      </section>

      <section className="block svp-over" id="our-services">
        <div className="wrap">
          <Reveal className="svp-head">
            <h2>Our Services</h2>
            <p>Three ways we work with equipment owners and buyers. Choose the one you need.</p>
          </Reveal>
          <Reveal className="svp-over-grid">
            {OVERVIEW.map((s) => (
              <article key={s.id}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <a href={`#${s.id}`}>
                  {s.link} <Arrow />
                </a>
              </article>
            ))}
          </Reveal>
        </div>
      </section>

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
            <h2>Sell Your Used Oilfield Equipment</h2>
            <p>
              Whether you are upgrading your fleet, selling surplus equipment, or looking to recover value from unused assets, Q-Resources helps
              connect your equipment with relevant buyers across the oilfield industry.
            </p>
            <p>
              Our brokerage services support equipment owners throughout the selling process. We focus on used slickline and E-Line equipment,
              alongside other relevant equipment categories.
            </p>
            <Points items={SELL_POINTS} label="What our selling service includes" />
            <div className="svp-actions">
              <IntentLink className="btn-o" intent="Sell equipment">
                List Your Equipment
              </IntentLink>
            </div>
          </div>
        </div>
      </section>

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
            <h2>Used Oilfield Equipment Sourcing</h2>
            <p>
              Finding the right used oilfield equipment is not always limited to browsing available inventory. Q-Resources uses its industry
              relationships and equipment sourcing capabilities to help businesses identify equipment that meets their specific operational
              requirements.
            </p>
            <p>
              Whether you are looking for a slickline unit, an E-Line truck, or other specialized oilfield equipment, our team can assist in
              identifying suitable opportunities.
            </p>
            <Points items={FIND_POINTS} label="What our sourcing service includes" />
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
              <h2>Oilfield Equipment Project Management</h2>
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
          <div className="svp-pm-groups">
            {PM_GROUPS.map((g) => (
              <div key={g.title}>
                <h3>{g.title}</h3>
                <Points items={g.points} label={g.title} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block svp-why" id="why-q">
        <div className="wrap">
          <Reveal className="svp-head">
            <h2>Why Work With Q-Resources?</h2>
          </Reveal>
          <Reveal className="svp-why-grid">
            {WHY.map((w) => (
              <div key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* the closing box below is the call to action, so the FAQ has no button */}
      <Faq
        id="services-faq"
        items={FAQS}
        title="Frequently Asked Questions"
        desc="Selling, sourcing and project management at Q-Resources."
        cta={null}
      />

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
    </main>
  );
}
