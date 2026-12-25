import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import site from "@/content/site.json";
import StoryTimeline from "@/components/StoryTimeline";
import VideoFacade from "@/components/VideoFacade";
import Faq, { type FaqEntry } from "@/components/Faq";
import { QCta } from "@/components/Services";
import { breadcrumbData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About Us | Quantum Resource Facilius, Providence, Utah",
  description:
    "Meet Quantum Resource Facilius: 25+ years in the oilfield and over 40 years in manufacturing. Read our story and how we help buyers and sellers of equipment.",
  path: "/about/",
});

/* Content of www.q-resources.com/about/ (imported into content/site.json).
   The live page shows its story as slide pictures; here each slide is a
   real section: About Us (hero, with the video) → founder → reviews → Our Story timeline → trust. */
export default function AboutPage() {
  const a = site.pages.about;
  /* About questions, answered only with the About page's own text */
  const faqs: FaqEntry[] = [
    {
      q: "Who founded Quantum Resource Facilius?",
      a: `${a.founder.name}, ${a.founder.role}. Russ co-founded another company in Northern Utah in 2005 manufacturing wireline trucks and equipment; the company was sold in 2017 and Russ continued on as General Manager.`,
    },
    {
      q: "When and how did Q start?",
      a: "In 2020 with the industry down turn and worldwide slowdown, the Utah facility was closed. That resulted in the Genesis of Quantum Resource Facilius, established in 2020 with only 1 client involved in the process.",
    },
    {
      q: "How much experience does the team have?",
      a: "25+ years in the oil & gas industry, over 40 years in manufacturing and over 25 years of project management. Offering quality above quantity is part of our foundation.",
    },
    {
      q: "Who does Q work with?",
      a: "We partner globally and offer solutions for buyers and sellers of oilfield and energy equipment. As time passed, we quickly grew a multiple client base, and we still continue growing upward.",
    },
    {
      q: "What does Q value most?",
      a: "Trust. Collaboration is key to reaching goals, within our company and when partnering with other companies. We believe that any issue, big or small, can be resolved by healthy and honest communication among all parties.",
    },
    {
      q: "What can I expect when working with Q?",
      a: "To be treated with kindness, respect, honesty, and dignity. When our clients are successful, we are successful, and we believe that helping our clients succeed is the best way to accomplish this.",
    },
  ];
  return (
    <>
      <main>
        {/* 1. About Us */}
        <section className="ab-hero">
          <img className="ab-hero-bg" src={a.hero.image} alt="" />
          <div className={`wrap ab-hero-inner${a.video ? " has-video" : ""}`}>
            <div className="ab-hero-text">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true"> / </span>
              <Link href="/about/" aria-current="page">
                {a.title}
              </Link>
            </nav>
            <h1>{a.hero.title}</h1>
            {a.hero.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
            </div>
            {/* the company video sits beside the text */}
            {a.video ? <VideoFacade
                src={a.video}
                title="Quantum Resource Facilius"
                poster="/assets/images/about-video-poster.webp"
                playAt={[48.8, 42.6]}
              /> : null}
          </div>
        </section>

        {/* 2. Founder */}
        <section className="block ab-founder">
          <div className="wrap ab-founder-grid">
            <img className="ab-founder-photo" src={a.founder.image} alt={`${a.founder.name}, ${a.founder.role}`} loading="lazy" />
            <div className="ab-founder-body">
              <h2>{a.founder.name}</h2>
              <span className="ab-founder-role">{a.founder.role}</span>
              <blockquote className="ab-founder-quote">
              {a.founder.quote.map((t, i) => (
                <p key={t}>
                  {i === 0 ? "“" : ""}
                  {t}
                  {i === a.founder.quote.length - 1 ? "”" : ""}
                </p>
              ))}
              </blockquote>
            </div>
          </div>
        </section>

        {/* 3. Reviews */}
        <section className="block about-quotes">
          <div className="wrap">
            <div className="sec-head">
              <h2>{a.testimonialsTitle}</h2>
            </div>
            <div className="quote-grid">
              {a.testimonials.map((q) => (
                <blockquote key={q.cite}>
                  <p>
                    <span className="qm" aria-hidden="true">“</span>
                    {q.quote}
                    <span className="qm" aria-hidden="true">”</span>
                  </p>
                  <cite>{q.cite}</cite>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Our Story: History and Story as one timeline (2005 → today) */}
        <StoryTimeline title={a.timeline.title} items={a.timeline.items} />

        {/* 6. We Value Trust */}
        <section className="block ab-split ab-trust">
          {/* text left, photo right (on phones the photo comes first) */}
          <div className="wrap ab-split-grid ab-trust-grid">
            <figure className="ab-trust-media">
              <img className="ab-trust-img" src={a.trust.image} alt="Two colleagues reviewing a wireline truck design on a computer screen" loading="lazy" />
            </figure>
            <div className="ab-split-text ab-trust-text">
              <h2>{a.trust.title}</h2>
              {a.trust.paragraphs.map((t) => (
                <p key={t} className="ab-trust-lead">
                  {t}
                </p>
              ))}
              <ul className="ab-trust-points">
                {a.trust.points.map((pt) => (
                  <li key={pt.title}>
                    <p>
                      <strong>{pt.title}.</strong> {pt.text}
                    </p>
                  </li>
                ))}
              </ul>
              {/* what the values mean in practice: facts stated elsewhere on the site */}
              <div className="ab-trust-proof">
                <p className="ab-trust-proof-title">{a.trust.proofTitle}</p>
                <ul>
                  {a.trust.proof.map((t) => (
                    <li key={t}>
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQs about the company, same design as the home page. No button:
            the closing band below is the page's one call to action */}
        <Faq
          id="about-faq"
          items={faqs}
          title="About Q: Questions & Answers"
          desc="Who we are, where we started and how we work."
          cta={null}
        />

        {/* closing call to action, the same one that ends the home page */}
        <QCta
          text="Russ and the Q team have worked in wireline since 2005. Tell us what you need, and we will handle it with you directly, honestly and in confidence."
          button="Tell us what you need"
        />
      </main>
      <JsonLd data={breadcrumbData([{ label: "About", href: "/about/" }])} />
    </>
  );
}
