import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/ServicesPage";
import { SERVICE_PAGES } from "@/lib/data";

type Props = { params: Promise<{ service: string }> };

const META: Record<string, { title: string; description: string }> = {
  sell: {
    title: "Sell Used Oilfield Equipment | Q-Resources",
    description:
      "Sell your used slickline, E-Line and oilfield equipment with Q-Resources. We list and promote it, find buyers and assist with the price negotiation.",
  },
  find: {
    title: "Used Oilfield Equipment Sourcing | Q-Resources",
    description:
      "Tell Q-Resources which used oilfield equipment you need. We search our industry network for slickline units, E-Line trucks and more, beyond our own listings.",
  },
  "project-management": {
    title: "Oilfield Equipment Project Management | Q-Resources",
    description:
      "Project management for oilfield equipment: buyer and seller representation, supplier coordination, visits and audits, and progress reporting.",
  },
};

const idOf = (address: string) => Object.keys(SERVICE_PAGES).find((id) => SERVICE_PAGES[id] === address) ?? "";

export function generateStaticParams() {
  return Object.values(SERVICE_PAGES).map((service) => ({ service }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return META[idOf((await params).service)] ?? {};
}

export default async function Page({ params }: Props) {
  const id = idOf((await params).service);
  if (!id) notFound();
  return <ServiceDetail id={id} />;
}
