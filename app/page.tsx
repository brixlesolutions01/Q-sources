import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import { Contact, CtaBand } from "@/components/Contact";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import HomeSearch from "@/components/HomeSearch";
import Services from "@/components/Services";
import Spotlight from "@/components/Spotlight";
import Yard from "@/components/Yard";

export default function Home() {
  return (
    <main id="top">
      <Hero />
      <HomeSearch />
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
  );
}
