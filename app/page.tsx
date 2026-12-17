import { Process, WhyQ } from "@/components/About";
import Categories from "@/components/Categories";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Services, { QCta } from "@/components/Services";
import Spotlight from "@/components/Spotlight";
import Yard from "@/components/Yard";

/* The request form is not on the home page: every call to action opens it on /contact/. */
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
      <QCta />
    </main>
  );
}
