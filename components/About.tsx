"use client";

import { useSite } from "./SiteContext";
import { Arrow, Figure, Reveal } from "./ui";

const STEPS = [
  { no: "1", title: "Tell us", text: "Send what you want to sell, or what you need to find." },
  { no: "2", title: "We search", text: "We list or source equipment across multiple platforms and through our industry network." },
  { no: "3", title: "We negotiate", text: "We work to get the best price, protecting your privacy and interests." },
  { no: "4", title: "We deliver", text: "Supplier audits and progress reporting keep delivery on track, even remotely." },
];

const STRATEGY = [
  "Connect resources client to client",
  "Facilitate honest and fair transactions",
  "Provide simple solutions and implement effective plans of action",
  "Provide a superior service while having fun, and helping to manifest a better world",
  "Do business with integrity, respect, and honor",
];

const STATS = [
  { n: "25+", label: "years of project management" },
  { n: "25+", label: "years in the oilfield" },
  { n: "25+", label: "years of marketing and design" },
  { n: "40+", label: "years of manufacturing management" },
];

export function Process() {
  const { t } = useSite();
  return (
    <section className="block process">
      <div className="wrap">
        <Reveal className="deal-head">
          <h2>{t("deal_title")}</h2>
          <p>Clear steps, direct communication, and no online payments. Every transaction is arranged directly with you.</p>
        </Reveal>
        <div className="steps">
          {STEPS.map((s) => (
            <Reveal key={s.no} className="step">
              <span className="pno">{s.no}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyQ() {
  const { t } = useSite();
  return (
    <section className="block about-v2" id="about">
      <div className="wrap">
        <Reveal className="why-head">
          <h2>{t("why_title")}</h2>
          <p>Decades of field, sales and manufacturing experience behind every transaction.</p>
        </Reveal>
        <div className="why-grid">
          <Reveal className="strategy">
            <h3>Our strategy</h3>
            <ul>
              {STRATEGY.map((s) => (
                <li key={s}>
                  <span className="sarrow arrow-plain" aria-hidden="true">
                    <Arrow />
                  </span>
                  {s}
                </li>
              ))}
            </ul>
            <blockquote>
              “Whether you think you can or think you can’t, you’re right.”
              <footer>— Henry Ford · When we help you win, we succeed.</footer>
            </blockquote>
          </Reveal>
          <div className="why-stats">
            <div className="stat-grid">
              {STATS.map((s) => (
                <Reveal key={s.label} className="stat-card">
                  <b><Figure n={s.n} /></b>
                  <span>{s.label}</span>
                </Reveal>
              ))}
            </div>
            <Reveal className="cert-bar">Certified auditor: ISO 9001-2015, 14001-2015, 45001-2015</Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
