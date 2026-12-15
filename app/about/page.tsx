import type { Metadata } from "next";
import Link from "next/link";
import { sized } from "@/lib/img";
import site from "@/content/site.json";

export const metadata: Metadata = { title: "About — Quantum Resource Facilius" };

/* Content of www.q-resources.com/about/ (imported into content/site.json).
   The live page shows its story as slide pictures; here each slide is a
   real section: About Us (hero) → founder → reviews → history → story. */
export default function AboutPage() {
  const a = site.pages.about;
  return (
    <main>
      {/* 1. About Us */}
      <section className="ab-hero">
        <img className="ab-hero-bg" src={a.hero.image} alt="" />
        <div className="wrap ab-hero-inner">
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
          <span className="ab-tag">{a.hero.tagline}</span>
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

      {/* 4. Our History: its picture fills the screen and stays still while
         the page scrolls, so it shows only through this section like a window */}
      <section className="block ab-window" style={{ backgroundImage: `url("${a.history.bg}")` }}>
        <div className="wrap">
          <div className="ab-split-text ab-window-text">
            <h2>{a.history.title}</h2>
            {a.history.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Our Story */}
      <section className="block ab-split flip">
        <div className="wrap ab-split-grid">
          {/* the picture is exactly as tall as the text beside it, never cropped */}
          <div className="ab-fit-media">
            <picture>
              {/* phones show the sketch at its own shape, the wide paper is for desktop */}
              <source media="(max-width: 1020px)" srcSet={a.story.imageNarrow} />
              <img src={a.story.image} alt="" loading="lazy" />
            </picture>
          </div>
          <div className="ab-split-text">
            <h2>{a.story.title}</h2>
            {a.story.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 6. We Value Trust */}
      <section className="block ab-split ab-trust">
        {/* same look as Our Story, mirrored: photo left, text right */}
        <div className="wrap ab-split-grid ab-trust-grid">
          <img className="ab-trust-img" src={a.trust.image} alt="" loading="lazy" />
          <div className="ab-split-text">
            <h2>{a.trust.title}</h2>
            {a.trust.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      {a.video ? (
        <section className="block about-intro">
          <div className="wrap about-top">
            <div className="about-video">
              <iframe src={a.video} title="Quantum Resource Facilius" allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
            </div>
            {a.photo ? <img className="about-photo" src={sized(a.photo, 600)} alt="" loading="lazy" /> : null}
          </div>
        </section>
      ) : null}

      <section className="ctaband">
        <div className="wrap row">
          <h2>{a.ctaTitle}</h2>
          <Link className="btn-o" href="/contact/">
            {a.ctaButton}
          </Link>
        </div>
      </section>
    </main>
  );
}
