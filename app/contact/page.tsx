import type { Metadata } from "next";
import { RequestForm } from "@/components/Contact";
import PageHead from "@/components/PageHead";
import site from "@/content/site.json";
import { CONTACT_PHONE } from "@/lib/data";

export const metadata: Metadata = { title: "Contact — Quantum Resource Facilius" };

/* Content of www.q-resources.com/contact/ (imported into content/site.json),
   plus the site's request form. */
export default function ContactPage() {
  const c = site.pages.contact;
  return (
    <main>
      <PageHead title={c.title} crumbs={[{ href: "/contact/", label: c.title }]} />
      <section className="block contact-sec contact-page">
        <div className="wrap">
          <div className="contact-grid">
            <div className="contact-left">
              <p>{c.intro}</p>
              <h2>{c.heading}</h2>
              <address className="contact-info">
                {c.address.map((l) => (
                  <span key={l}>{l}</span>
                ))}
                <a href={CONTACT_PHONE.href} dir="ltr">
                  {CONTACT_PHONE.label}
                </a>
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </address>
            </div>
            <RequestForm />
          </div>
        </div>
      </section>
    </main>
  );
}
