import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import ServicesPage from "@/components/ServicesPage";
import { breadcrumbData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Oilfield Equipment Brokerage & Sourcing Services | Q-Resources",
  description:
    "Sell or source used oilfield equipment with Q-Resources. Specializing in slickline and E-Line equipment, brokerage, and project management services.",
  path: "/services/",
});

export default function Page() {
  return (
    <>
      <ServicesPage />
      <JsonLd data={breadcrumbData([{ label: "Services", href: "/services/" }])} />
    </>
  );
}
