import type { Metadata } from "next";
import Link from "next/link";
import { sized } from "@/lib/img";
import PageHead from "@/components/PageHead";
import site from "@/content/site.json";

export const metadata: Metadata = { title: "About — Quantum Resource Facilius" };

/* Content of www.q-resources.com/about/ (imported into content/site.json). */
export default function AboutPage() {
  const a = site.pages.about;
  return (
    <main>
      <PageHead title={a.title} crumbs={[{ href: "/about/", label: a.title }]} />

      <section className="block about-intro">
        <div className="wrap about-top">
          {a.video ? (
            <div className="about-video">
              <iframe src={a.video} title="Quantum Resource Facilius" allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
            </div>
          ) : null}
          {a.photo ? <img className="about-photo" src={sized(a.photo, 600)} alt="" /> : null}
        </div>
      </section>

      <section className="block about-quotes">
        <div className="wrap">
          <div className="sec-head">
            <h2>{a.testimonialsTitle}</h2>
          </div>
          <div className="quote-grid">
            {a.testimonials.map((q) => (
              <blockquote key={q.cite}>
                <p>{q.quote}</p>
                <cite>{q.cite}</cite>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {a.gallery.length ? (
        <section className="block about-gallery">
          <div className="wrap gallery-grid">
            {a.gallery.map((src) => (
              <img key={src} src={sized(src, 900)} alt="" loading="lazy" />
            ))}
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
