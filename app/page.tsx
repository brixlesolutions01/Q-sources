import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import { Contact, CtaBand } from "@/components/Contact";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Spotlight from "@/components/Spotlight";
import Yard from "@/components/Yard";

export default function Home() {
  return (
    <main id="top">
      <Hero />
      <Categories />
      <Yard />
      <Spotlight />
      <Services compact />
      <Process />
      <WhyQ />
      <Faq />
      <Contact />
      <CtaBand />
    </main>
  );
}
