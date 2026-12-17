import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import { Contact } from "@/components/Contact";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Spotlight from "@/components/Spotlight";
import Yard from "@/components/Yard";

/* Home calls to action scroll to the form at the bottom; on other pages they open it on /contact/. */
export default function Home() {
  return (
    <main id="top">
      <Hero />
      <Categories />
      <Yard />
      <Spotlight />
      <Services compact />
      <WhyQ />
      <Process />
      <Faq />
      <Contact />
    </main>
  );
}
