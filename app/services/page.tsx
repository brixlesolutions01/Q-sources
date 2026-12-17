import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Services from "@/components/Services";

export const metadata: Metadata = { title: "Services | Quantum Resource Facilius" };

/* The three services (sell, find, project management), as on the home page.
   The header's Services menu links to each one: /services/#sell … */
export default function ServicesPage() {
  return (
    <main>
      <PageHead title="Services" crumbs={[{ href: "/services/", label: "Services" }]} />
      <Services />
    </main>
  );
}
