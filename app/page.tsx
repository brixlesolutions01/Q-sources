import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Services, { QCta } from "@/components/Services";
import Spotlight from "@/components/Spotlight";
import { SOCIAL } from "@/components/icons";
import Yard from "@/components/Yard";
import { companyData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Used Wireline & Oilfield Equipment | Quantum Resource Facilius",
  description: "Buy or sell used wireline, slickline, cased hole and oilfield equipment worldwide with Quantum Resource Facilius. Browse trucks, swab rigs and more.",
  path: "/",
});

/* The request form is not on the home page: every call to action opens it on /contact/. */
export default function Home() {
  return (
    <>
      <main id="top">
        <Hero />
        <Categories />
        <Yard />
        <Spotlight />
        <Services compact />
        <WhyQ />
        <Process />
        <Faq />
        <QCta />
      </main>
      <JsonLd data={companyData(SOCIAL.map((s) => s.href))} />
    </>
  );
}
