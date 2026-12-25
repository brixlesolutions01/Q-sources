import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import { RequestForm } from "@/components/Contact";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import site from "@/content/site.json";
import { CONTACT_PHONE } from "@/lib/data";
import { breadcrumbData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact Us to Buy or Sell Oilfield Equipment | Q-Resources",
  description:
    "Contact Quantum Resource Facilius in Providence, Utah to buy, sell or source used wireline and oilfield equipment. Call 435 BEAM-192 or send a request.",
  path: "/contact/",
});

/* Content of www.q-resources.com/contact/ (imported into content/site.json),
   with lines from the site's About page, the request form and the site's FAQ. */
export default function ContactPage() {
  const c = site.pages.contact;
  const a = site.pages.about;
  const place = c.address.join(", ");
  const [user, domain] = c.email.split("@");
  return (
    <>
      <main className="ct-light">
        {/* Plain hero: title, the line from the live contact page and the ways to reach Q */}
        <section className="ct-hero">
          <div className="wrap ct-hero-inner">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true"> / </span>
              <Link href="/contact/" aria-current="page">
                {c.title}
              </Link>
            </nav>
            <h1>{c.title}</h1>
            <p>{c.intro}</p>

            <div className="ct-cards">
              <a className="ct-card" href={`mailto:${c.email}`}>
                <span className="ct-ic">
                  <MailIcon />
                </span>
                <span className="ct-txt">
                  <b>Email</b>
                  <span dir="ltr">
                    {/* on narrow phones the address breaks before the @, not mid-word */}
                    {user}
                    <wbr />@{domain}
                  </span>
                </span>
              </a>
              <a className="ct-card" href={CONTACT_PHONE.href}>
                <span className="ct-ic">
                  <PhoneIcon />
                </span>
                <span className="ct-txt">
                  <b>Phone</b>
                  <span dir="ltr">{CONTACT_PHONE.label}</span>
                </span>
              </a>
              {/* opens the address in Google Maps, so it is a link like the other two */}
              <a className="ct-card" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noopener noreferrer">
                <span className="ct-ic">
                  <PinIcon />
                </span>
                <address className="ct-txt">
                  <b>Location</b>
                  <span>{place}</span>
                </address>
              </a>
            </div>
          </div>
        </section>

        <section className="block contact-sec contact-page" id="contact">
          <div className="wrap contact-grid">
            <div className="contact-left">
              <h2>{c.heading}</h2>
              {a.hero.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}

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
                  <span>25+ years of project management and ISO 9001, 14001, 45001 auditing.</span>
                </div>
              </div>
            </div>

            {/* every call to action on the site links to this page (/contact/) */}
            <div className="ct-formbox" id="contact-form">
              <h3>Send a request</h3>
              <p>Tell us what you need or what you want to sell, and we will reply within one business day.</p>
              <RequestForm />
            </div>
          </div>
        </section>
      </main>
      <JsonLd data={breadcrumbData([{ label: "Contact", href: "/contact/" }])} />
    </>
  );
}
