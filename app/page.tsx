import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import { Contact, CtaBand } from "@/components/Contact";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import { Header, TopStrip } from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import { SiteProvider } from "@/components/SiteContext";
import Spotlight from "@/components/Spotlight";
import Yard from "@/components/Yard";

export default function Home() {
  return (
    <SiteProvider>
      <TopStrip />
      <Header />
      <main id="top">
        <Hero />
        <Categories />
        <Yard />
        <Spotlight />
        <Services />
        <Process />
        <WhyQ />
        <Faq />
        <Contact />
        <CtaBand />
      </main>
      <Footer />
    </SiteProvider>
  );
}
